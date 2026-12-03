/**
 * Secret Diary — Lumiverse Spindle Backend
 *
 * Reads the last ~15 messages of the active chat, lets the user pick any
 * configured Lumiverse Connection Profile, generates a private in-character
 * diary entry / unspoken monologue / unsent letter via `spindle.generate.quiet()`,
 * and stores the journal timeline per chat in `spindle.userStorage` without ever
 * touching or polluting the chat transcript.
 *
 * Operator-scoped safe: forwards `userId` and replies with `frontendSessionId`.
 */

declare const spindle: any;

interface DiaryEntry {
  id: string;
  chatId: string;
  characterName: string;
  characterImageId: string | null;
  style: 'diary' | 'monologue' | 'letter';
  title: string;
  mood: string;
  body: string;
  unspoken: string;
  createdAt: number;
  messageCountAtTime: number;
}

interface ConnectionSummary {
  id: string;
  name: string;
  provider: string;
  model: string;
  isDefault: boolean;
}

interface DiarySettings {
  connectionId: string;
}

function replyTo(payload: Record<string, unknown>, userId?: string, frontendSessionId?: string) {
  const opts = frontendSessionId ? { frontendSessionId } : undefined;
  spindle.sendToFrontend(payload, userId, opts);
}

function cleanProse(raw: string): string {
  let t = String(raw || '');
  t = t.replace(/```[\s\S]*?```/g, ' ');
  t = t.replace(/<(?:think|thinking|reasoning|analysis|status|tracker|hud)\b[^>]*>[\s\S]*?<\/(?:think|thinking|reasoning|analysis|status|tracker|hud)\s*>/gi, ' ');
  t = t.replace(/<(?:think|thinking|reasoning)\b[^>]*>[\s\S]*$/i, ' ');
  t = t.replace(/<[^>]+>/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

function storageKey(chatId: string): string {
  return `diaries/${String(chatId).replace(/[^\w.-]/g, '_')}.json`;
}

async function readSettings(userId?: string): Promise<DiarySettings> {
  const uOpt = userId ? { userId } : {};
  const saved = await spindle.userStorage
    .getJson('settings.json', { fallback: {}, ...uOpt })
    .catch(() => ({}));
  return {
    connectionId: typeof saved?.connectionId === 'string' ? saved.connectionId : '',
  };
}

async function saveSettings(patch: Partial<DiarySettings>, userId?: string): Promise<DiarySettings> {
  const uOpt = userId ? { userId } : {};
  const prev = await readSettings(userId);
  const next: DiarySettings = { ...prev, ...patch };
  await spindle.userStorage.setJson('settings.json', next, { ...uOpt });
  return next;
}

async function listConnections(userId?: string): Promise<ConnectionSummary[]> {
  try {
    const raw = await spindle.connections.list(userId);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter((c: any) => c && c.id)
      .map((c: any) => ({
        id: String(c.id),
        name: String(c.name || c.model || 'Connection').trim(),
        provider: String(c.provider || '').trim(),
        model: String(c.model || '').trim(),
        isDefault: Boolean(c.is_default ?? c.isDefault),
      }));
  } catch (err) {
    spindle.log?.warn?.('[Secret Diary] Could not list connections:', err);
    return [];
  }
}

async function readEntries(chatId: string, userId?: string): Promise<DiaryEntry[]> {
  const uOpt = userId ? { userId } : {};
  const list = await spindle.userStorage
    .getJson(storageKey(chatId), { fallback: [], ...uOpt })
    .catch(() => []);
  return Array.isArray(list) ? list : [];
}

async function writeEntries(chatId: string, entries: DiaryEntry[], userId?: string) {
  const uOpt = userId ? { userId } : {};
  await spindle.userStorage.setJson(storageKey(chatId), entries, { ...uOpt });
}

async function getChatContextInfo(chatId: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  let chat: any = null;
  try {
    chat = await spindle.chats.get(chatId, uOpt);
  } catch {
    try {
      const all = await spindle.chats.list({ limit: 200, offset: 0, ...uOpt });
      chat = (all?.data || []).find((c: any) => String(c.id) === String(chatId)) || null;
    } catch {}
  }

  let character: any = null;
  if (chat?.character_id) {
    try {
      character = await spindle.characters.get(String(chat.character_id), uOpt);
    } catch {}
  }

  return {
    chatName: String(chat?.name || ''),
    characterName: String(character?.name || chat?.name || 'Character'),
    characterImageId: character?.image_id ? String(character.image_id) : null,
    personality: String(character?.personality || character?.description || '').slice(0, 900),
  };
}

function parseDiaryJson(rawText: string, fallbackName: string): { title: string; mood: string; body: string; unspoken: string } {
  const cleaned = String(rawText || '')
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/gi, '')
    .trim();

  const a = cleaned.indexOf('{');
  const b = cleaned.lastIndexOf('}');
  if (a >= 0 && b > a) {
    try {
      const obj = JSON.parse(cleaned.slice(a, b + 1));
      if (obj && typeof obj.body === 'string' && obj.body.trim()) {
        return {
          title: String(obj.title || 'After tonight').trim().slice(0, 64),
          mood: String(obj.mood || 'Restless').trim().slice(0, 28),
          body: String(obj.body).trim(),
          unspoken: String(obj.unspoken || '').trim().slice(0, 220),
        };
      }
    } catch {
      // Fallback to raw prose below
    }
  }

  return {
    title: `${fallbackName}'s Private Page`,
    mood: 'Unspoken',
    body: cleaned.replace(/^```[\w]*\n?|```$/g, '').trim(),
    unspoken: '',
  };
}

async function generateDiaryEntry(
  chatId: string,
  style: 'diary' | 'monologue' | 'letter',
  requestedConnectionId: string,
  userId?: string,
): Promise<DiaryEntry> {
  const uOpt = userId ? { userId } : {};
  const [info, connections, settings] = await Promise.all([
    getChatContextInfo(chatId, userId),
    listConnections(userId),
    readSettings(userId),
  ]);

  if (!connections.length) {
    throw new Error('No Lumiverse connection profiles found. Add an API connection in Lumiverse Settings → Connections first.');
  }

  let chosenConnId = requestedConnectionId || settings.connectionId || '';
  if (chosenConnId && !connections.some((c) => c.id === chosenConnId)) {
    chosenConnId = '';
  }
  // If user left it on "Default" and none is marked default, fall back to their first connection
  if (!chosenConnId && !connections.some((c) => c.isDefault)) {
    chosenConnId = connections[0].id;
  }

  let messages: any[] = [];
  try {
    messages = await spindle.chat.getMessages(chatId, { tail: 16, light: true });
  } catch {
    messages = await spindle.chat.getMessages(chatId, { tail: 16 });
  }

  const valid = (Array.isArray(messages) ? messages : [])
    .filter((m) => String(m?.role || '').toLowerCase() !== 'system' && typeof m?.content === 'string' && m.content.trim());

  if (!valid.length) {
    throw new Error('Not enough messages in this chat yet to write a diary entry.');
  }

  const transcript = valid
    .slice(-15)
    .map((m) => {
      const speaker = String(m.role).toLowerCase() === 'user'
        ? (m.name || 'User')
        : (m.name || info.characterName);
      return `${speaker}: ${cleanProse(m.content).slice(0, 900)}`;
    })
    .join('\n\n');

  const stylePrompt =
    style === 'monologue'
      ? `Write a raw, intimate internal monologue of ${info.characterName}'s unspoken thoughts in the exact quiet moment right after the last message—what they wanted to say or do, but held back.`
      : style === 'letter'
        ? `Write a short, deeply personal unsent letter from ${info.characterName} addressed to the other person in the scene—something they would fold away and never actually hand over.`
        : `Write a private, candid first-person diary entry by ${info.characterName} reflecting on what just happened in the scene—raw, authentic to their voice, never theatrical or OOC.`;

  const prompt = `You are writing strictly in-character as ${info.characterName}.
${info.personality ? `\nCharacter notes:\n${info.personality}\n` : ''}
Recent scene transcript:
<scene>
${transcript}
</scene>

Task:
${stylePrompt}

Rules:
- Stay 100% faithful to ${info.characterName}'s voice, pride, flaws, and emotional restraint.
- Match the EXACT language used in the scene transcript (e.g., English, Russian, Indonesian, etc.).
- Keep the entry evocative and grounded (roughly 110–210 words). Avoid generic AI clichés.
- Return ONLY valid JSON with these exact keys and no extra commentary:
{"title":"poetic 2–5 word entry title","mood":"1–2 word emotional state","body":"the full first-person entry (use \\n\\n for paragraphs)","unspoken":"one short haunting sentence they would never admit out loud"}`;

  const result = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.85 },
    ...(chosenConnId ? { connection_id: chosenConnId } : {}),
    ...uOpt,
  });

  const raw = String(result?.content || '').trim();
  if (!raw) {
    throw new Error('The model returned an empty response. Try picking another Connection Profile above.');
  }

  const parsed = parseDiaryJson(raw, info.characterName);
  const entry: DiaryEntry = {
    id: `de_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    chatId,
    characterName: info.characterName,
    characterImageId: info.characterImageId,
    style,
    title: parsed.title,
    mood: parsed.mood,
    body: parsed.body,
    unspoken: parsed.unspoken,
    createdAt: Date.now(),
    messageCountAtTime: valid.length,
  };

  const existing = await readEntries(chatId, userId);
  const updated = [entry, ...existing].slice(0, 60);
  await writeEntries(chatId, updated, userId);
  return entry;
}

spindle.onFrontendMessage(async (payload: any, userId?: string, frontendSessionId?: string) => {
  if (!payload || typeof payload !== 'object' || !payload.type) return;
  const reqId = payload.reqId;

  const ok = (data: unknown) => replyTo({ type: 'sdry_res', reqId, ok: true, data }, userId, frontendSessionId);
  const fail = (err: unknown) => {
    const message = err instanceof Error ? err.message : String(err);
    spindle.log?.error?.(`[Secret Diary] ${payload.type} failed:`, err);
    replyTo({ type: 'sdry_res', reqId, ok: false, error: message }, userId, frontendSessionId);
  };

  try {
    switch (payload.type) {
      case 'sdry_load': {
        const chatId = String(payload.chatId || '');
        const [connections, settings] = await Promise.all([
          listConnections(userId),
          readSettings(userId),
        ]);

        if (!chatId) {
          ok({ empty: true, entries: [], info: null, connections, connectionId: settings.connectionId });
          break;
        }
        const [entries, info] = await Promise.all([
          readEntries(chatId, userId),
          getChatContextInfo(chatId, userId),
        ]);
        ok({ empty: false, entries, info, connections, connectionId: settings.connectionId });
        break;
      }

      case 'sdry_set_connection': {
        const connectionId = String(payload.connectionId || '');
        const saved = await saveSettings({ connectionId }, userId);
        ok({ connectionId: saved.connectionId });
        break;
      }

      case 'sdry_write': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first to write a diary entry.');
        const style = payload.style === 'monologue' || payload.style === 'letter' ? payload.style : 'diary';
        const connectionId = String(payload.connectionId || '');
        const entry = await generateDiaryEntry(chatId, style, connectionId, userId);
        const entries = await readEntries(chatId, userId);
        ok({ entry, entries });
        break;
      }

      case 'sdry_delete': {
        const chatId = String(payload.chatId || '');
        const entryId = String(payload.entryId || '');
        const entries = await readEntries(chatId, userId);
        const next = entries.filter((e) => e.id !== entryId);
        await writeEntries(chatId, next, userId);
        ok({ entries: next });
        break;
      }

      default:
        break;
    }
  } catch (err) {
    fail(err);
  }
});
