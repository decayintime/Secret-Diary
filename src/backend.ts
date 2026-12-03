/**
 * Secret Diary — Lumiverse Spindle Backend (v1.1.0)
 *
 * - 3 distinct in-character formats: Private Diary, Unspoken Monologue, Unsent Letter
 * - Connection Profile picker (saved per user)
 * - Auto-Write every N messages (configurable per user, tracked per chat)
 * - Optional Prompt Injection per chat (`found` = user discovered the diary, `memory` = private continuity)
 *   with support for pinning specific entries or injecting the latest 3 entries
 * - Operator-scoped safe: forwards `userId` and replies with `frontendSessionId`
 */

declare const spindle: any;

type EntryStyle = 'diary' | 'monologue' | 'letter';
type InjectMode = 'found' | 'memory';

interface DiaryEntry {
  id: string;
  chatId: string;
  characterName: string;
  characterImageId: string | null;
  style: EntryStyle;
  title: string;
  mood: string;
  salutation?: string;
  body: string;
  signoff?: string;
  unspoken: string;
  createdAt: number;
  messageCountAtTime: number;
  auto?: boolean;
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
  autoEnabled: boolean;
  autoEvery: number;
  autoStyle: EntryStyle;
}

interface ChatMeta {
  lastAutoAtCount: number;
  injectEnabled: boolean;
  injectMode: InjectMode;
  pinnedIds: string[];
}

const DEFAULT_SETTINGS: DiarySettings = {
  connectionId: '',
  autoEnabled: false,
  autoEvery: 15,
  autoStyle: 'diary',
};

const DEFAULT_META: ChatMeta = {
  lastAutoAtCount: 0,
  injectEnabled: false,
  injectMode: 'found',
  pinnedIds: [],
};

const autoInFlight = new Set<string>();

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

function metaKey(chatId: string): string {
  return `meta/${String(chatId).replace(/[^\w.-]/g, '_')}.json`;
}

async function readSettings(userId?: string): Promise<DiarySettings> {
  const uOpt = userId ? { userId } : {};
  const saved = await spindle.userStorage
    .getJson('settings.json', { fallback: {}, ...uOpt })
    .catch(() => ({}));
  const rawEvery = Number(saved?.autoEvery);
  const autoEvery = Number.isFinite(rawEvery) ? Math.max(3, Math.min(100, Math.round(rawEvery))) : DEFAULT_SETTINGS.autoEvery;
  const rawStyle = saved?.autoStyle;
  const autoStyle: EntryStyle = rawStyle === 'monologue' || rawStyle === 'letter' ? rawStyle : 'diary';

  return {
    connectionId: typeof saved?.connectionId === 'string' ? saved.connectionId : '',
    autoEnabled: Boolean(saved?.autoEnabled),
    autoEvery,
    autoStyle,
  };
}

async function saveSettings(patch: Partial<DiarySettings>, userId?: string): Promise<DiarySettings> {
  const uOpt = userId ? { userId } : {};
  const prev = await readSettings(userId);
  const nextEvery = patch.autoEvery !== undefined
    ? Math.max(3, Math.min(100, Math.round(Number(patch.autoEvery) || DEFAULT_SETTINGS.autoEvery)))
    : prev.autoEvery;
  const nextStyle: EntryStyle =
    patch.autoStyle === 'diary' || patch.autoStyle === 'monologue' || patch.autoStyle === 'letter'
      ? patch.autoStyle
      : prev.autoStyle;

  const next: DiarySettings = {
    connectionId: typeof patch.connectionId === 'string' ? patch.connectionId : prev.connectionId,
    autoEnabled: typeof patch.autoEnabled === 'boolean' ? patch.autoEnabled : prev.autoEnabled,
    autoEvery: nextEvery,
    autoStyle: nextStyle,
  };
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

async function readChatMeta(chatId: string, userId?: string): Promise<ChatMeta> {
  const uOpt = userId ? { userId } : {};
  const m = await spindle.userStorage
    .getJson(metaKey(chatId), { fallback: {}, ...uOpt })
    .catch(() => ({}));
  return {
    lastAutoAtCount: Number(m?.lastAutoAtCount) || 0,
    injectEnabled: Boolean(m?.injectEnabled),
    injectMode: m?.injectMode === 'memory' ? 'memory' : 'found',
    pinnedIds: Array.isArray(m?.pinnedIds) ? m.pinnedIds.map(String) : [],
  };
}

async function writeChatMeta(chatId: string, patch: Partial<ChatMeta>, userId?: string): Promise<ChatMeta> {
  const uOpt = userId ? { userId } : {};
  const prev = await readChatMeta(chatId, userId);
  const next: ChatMeta = {
    lastAutoAtCount: patch.lastAutoAtCount !== undefined ? Number(patch.lastAutoAtCount) || 0 : prev.lastAutoAtCount,
    injectEnabled: patch.injectEnabled !== undefined ? Boolean(patch.injectEnabled) : prev.injectEnabled,
    injectMode: patch.injectMode === 'memory' ? 'memory' : patch.injectMode === 'found' ? 'found' : prev.injectMode,
    pinnedIds: Array.isArray(patch.pinnedIds) ? [...new Set(patch.pinnedIds.map(String))] : prev.pinnedIds,
  };
  await spindle.userStorage.setJson(metaKey(chatId), next, { ...uOpt });
  return next;
}

async function getChatContextInfo(chatId: string, userId?: string) {
  const uOpt = userId ? { userId } : {};
  let chat: any = null;
  try { chat = await spindle.chats.get(chatId); } catch {}
  if (!chat) {
    try {
      const all = await spindle.chats.list({ limit: 200, offset: 0, ...uOpt });
      chat = (all?.data || []).find((c: any) => String(c.id) === String(chatId)) || null;
    } catch {}
  }

  let character: any = null;
  if (chat?.character_id) {
    const cid = String(chat.character_id);
    try { character = await spindle.characters.get(cid); } catch {}
    if (!character) {
      try {
        const allChars = await spindle.characters.list({ limit: 200, offset: 0, ...uOpt });
        character = (allChars?.data || []).find((c: any) => String(c.id) === cid) || null;
      } catch {}
    }
  }

  let fallbackCharName = '';
  let messageCount = 0;
  try {
    const msgs = await spindle.chat.getMessages(chatId, { light: true, includeExtra: false });
    if (Array.isArray(msgs)) {
      const valid = msgs.filter((m: any) => String(m?.role || '').toLowerCase() !== 'system' && String(m?.content || '').trim());
      messageCount = valid.length;
      for (let i = valid.length - 1; i >= 0; i--) {
        if (String(valid[i].role).toLowerCase() === 'assistant' && valid[i].name) {
          fallbackCharName = String(valid[i].name).trim();
          break;
        }
      }
    }
  } catch {}

  const rawChatName = String(chat?.name || '').trim();
  const looksLikeTimestamp = /^[A-Z][a-z]{2}\s+\d{1,2},\s+\d{4}/.test(rawChatName);

  return {
    chatName: rawChatName,
    characterName: String(character?.name || fallbackCharName || (looksLikeTimestamp ? 'Character' : rawChatName) || 'Character'),
    characterImageId: character?.image_id ? String(character.image_id) : null,
    personality: String(character?.personality || character?.description || '').slice(0, 900),
    messageCount,
  };
}

function parseDiaryJson(
  rawText: string,
  fallbackName: string,
  style: EntryStyle,
): { title: string; mood: string; salutation?: string; body: string; signoff?: string; unspoken: string } {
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
          title: String(obj.title || (style === 'letter' ? 'Never Sent' : style === 'monologue' ? 'In The Quiet' : 'After Tonight')).trim().slice(0, 64),
          mood: String(obj.mood || 'Unspoken').trim().slice(0, 28),
          salutation: typeof obj.salutation === 'string' && obj.salutation.trim() ? obj.salutation.trim().slice(0, 60) : undefined,
          body: String(obj.body).trim(),
          signoff: typeof obj.signoff === 'string' && obj.signoff.trim() ? obj.signoff.trim().slice(0, 60) : undefined,
          unspoken: String(obj.unspoken || '').trim().slice(0, 220),
        };
      }
    } catch {}
  }

  return {
    title: `${fallbackName}'s Private Page`,
    mood: 'Unspoken',
    body: cleaned.replace(/^```[\w]*\n?|```$/g, '').trim(),
    unspoken: '',
  };
}

function buildStylePrompt(style: EntryStyle, charName: string, userName: string): { task: string; schema: string } {
  if (style === 'monologue') {
    return {
      task: `Write a RAW, IMMEDIATE, PRESENT-TENSE internal monologue of ${charName}'s mind in the exact quiet seconds right after the last message.
- This is NOT a diary entry and NOT written later—it is live stream-of-consciousness happening RIGHT NOW in their head.
- Use jagged pacing, half-finished thoughts, sensory fixation (a glance, their pulse, the silence), and the exact impulse they are trying to suppress.
- Do NOT write "Dear diary", dates, or past-tense recaps.`,
      schema: `{"title":"2–4 word mood title","mood":"1–2 word state","body":"raw present-tense internal monologue (90–160 words, use \\n\\n for beats)","unspoken":"the single impulse or confession they bit back in this exact second"}`,
    };
  }

  if (style === 'letter') {
    return {
      task: `Write an UNSENT LETTER from ${charName} addressed directly to ${userName}—written in second person ("you") as something ${charName} would fold up, hide in a drawer, and never actually hand over.
- Include a character-accurate opening salutation (e.g. "${userName}," or "To you,") and a closing sign-off/signature.
- Confess or admit things to "you" that ${charName} is too proud, scared, or guarded to say out loud.
- Include a short "P.S." postscript in the unspoken field.`,
      schema: `{"title":"2–5 word letter title","mood":"1–2 word tone","salutation":"opening greeting to ${userName}","body":"second-person unsent letter body (110–190 words, use \\n\\n for paragraphs)","signoff":"closing sign-off and signature","unspoken":"a short P.S. line they almost crossed out"}`,
    };
  }

  return {
    task: `Write a PRIVATE DIARY ENTRY by ${charName} later that night, looking back on what just happened in the scene.
- Past-tense reflection: candid, personal, slightly guarded even with themselves—replaying details they can't stop thinking about.
- Authentic to ${charName}'s voice, pride, and flaws; never theatrical or OOC.`,
    schema: `{"title":"2–5 word journal heading","mood":"1–2 word mood","body":"reflective first-person diary entry (120–200 words, use \\n\\n for paragraphs)","unspoken":"one quiet margin note they would never admit out loud"}`,
  };
}

async function generateDiaryEntry(
  chatId: string,
  style: EntryStyle,
  requestedConnectionId: string,
  userId?: string,
  isAuto = false,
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
  if (chosenConnId && !connections.some((c) => c.id === chosenConnId)) chosenConnId = '';
  if (!chosenConnId && !connections.some((c) => c.isDefault)) chosenConnId = connections[0].id;

  let messages: any[] = [];
  try {
    messages = await spindle.chat.getMessages(chatId, { tail: 16, light: true });
  } catch {
    messages = await spindle.chat.getMessages(chatId, { tail: 16 });
  }

  const valid = (Array.isArray(messages) ? messages : [])
    .filter((m) => String(m?.role || '').toLowerCase() !== 'system' && typeof m?.content === 'string' && m.content.trim());

  if (!valid.length) {
    throw new Error('Not enough messages in this chat yet to write an entry.');
  }

  let userName = 'User';
  for (let i = valid.length - 1; i >= 0; i--) {
    if (String(valid[i].role).toLowerCase() === 'user' && valid[i].name) {
      userName = String(valid[i].name).trim();
      break;
    }
  }

  const transcript = valid
    .slice(-15)
    .map((m) => {
      const speaker = String(m.role).toLowerCase() === 'user'
        ? (m.name || userName)
        : (m.name || info.characterName);
      return `${speaker}: ${cleanProse(m.content).slice(0, 900)}`;
    })
    .join('\n\n');

  const { task, schema } = buildStylePrompt(style, info.characterName, userName);

  const prompt = `You are writing strictly in-character as ${info.characterName}.
${info.personality ? `\nCharacter notes:\n${info.personality}\n` : ''}
Recent scene transcript:
<scene>
${transcript}
</scene>

Task:
${task}

Rules:
- Match the EXACT language used in the scene transcript.
- Avoid generic AI clichés.
- Return ONLY valid JSON matching this exact shape (no markdown fences, no commentary):
${schema}`;

  const result = await spindle.generate.quiet({
    messages: [{ role: 'user', content: prompt }],
    parameters: { temperature: 0.85 },
    ...(chosenConnId ? { connection_id: chosenConnId } : {}),
    ...uOpt,
  });

  const raw = String(result?.content || '').trim();
  if (!raw) {
    throw new Error('The model returned an empty response. Try picking another Connection Profile in Diary Settings.');
  }

  const parsed = parseDiaryJson(raw, info.characterName, style);
  const entry: DiaryEntry = {
    id: `de_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    chatId,
    characterName: info.characterName,
    characterImageId: info.characterImageId,
    style,
    title: parsed.title,
    mood: parsed.mood,
    salutation: parsed.salutation,
    body: parsed.body,
    signoff: parsed.signoff,
    unspoken: parsed.unspoken,
    createdAt: Date.now(),
    messageCountAtTime: info.messageCount || valid.length,
    auto: isAuto,
  };

  const existing = await readEntries(chatId, userId);
  const updated = [entry, ...existing].slice(0, 80);
  await writeEntries(chatId, updated, userId);
  if (info.messageCount > 0) {
    await writeChatMeta(chatId, { lastAutoAtCount: info.messageCount }, userId);
  }
  return entry;
}

/**
 * Format selected diary entries into a clean system prompt block for injection.
 */
function formatInjectedDiary(entries: DiaryEntry[], mode: InjectMode): string {
  const charName = entries[0]?.characterName || 'the character';
  const blocks = entries.map((e, i) => {
    const kind = e.style === 'letter' ? 'Unsent Letter' : e.style === 'monologue' ? 'Unspoken Thought' : 'Diary Entry';
    const parts = [
      `--- ${kind} #${i + 1}: "${e.title}" (Mood: ${e.mood}) ---`,
      e.salutation ? e.salutation : '',
      e.body,
      e.signoff ? `— ${e.signoff}` : '',
      e.unspoken ? `[Margin note / P.S.: ${e.unspoken}]` : '',
    ].filter(Boolean);
    return parts.join('\n');
  });

  if (mode === 'found') {
    return `[Secret Diary — Reference Context]
Below are private ${charName} journal pages / unsent letters that exist in-world. If the user's character discovers, reads, quotes, or confronts ${charName} about these pages in the scene, ${charName} knows these are their exact private words and should react authentically in character (embarrassment, defensiveness, vulnerability, etc.). Do not mention the diary unless the scene brings it up.

${blocks.join('\n\n')}`;
  }

  return `[Secret Diary — Private Inner Continuity]
Below are ${charName}'s own private, unspoken journal entries written earlier in this story. Treat them as ${charName}'s authentic hidden feelings and memories that subtly color their subtext—keep them private unless directly uncovered in-character.

${blocks.join('\n\n')}`;
}

// Prompt Interceptor: injects diary entries ONLY when toggled ON for the active chat
if (typeof spindle.registerInterceptor === 'function') {
  spindle.registerInterceptor(async (messages: any[], context: any) => {
    const chatId = context?.chatId ? String(context.chatId) : '';
    const targetUserId = context?.userId ? String(context.userId) : undefined;
    if (!chatId) return messages;

    const meta = await readChatMeta(chatId, targetUserId);
    if (!meta.injectEnabled) return messages;

    const allEntries = await readEntries(chatId, targetUserId);
    if (!allEntries.length) return messages;

    // Use pinned entries if any are pinned; otherwise inject the 3 most recent entries (oldest -> newest)
    let chosen: DiaryEntry[];
    if (meta.pinnedIds.length > 0) {
      const pinSet = new Set(meta.pinnedIds);
      chosen = allEntries.filter((e) => pinSet.has(e.id)).reverse();
      if (!chosen.length) chosen = allEntries.slice(0, 3).reverse();
    } else {
      chosen = allEntries.slice(0, 3).reverse();
    }

    const block = formatInjectedDiary(chosen, meta.injectMode);
    const nextMessages = Array.isArray(messages) ? [...messages] : [];
    const insertIdx = nextMessages.length > 0 ? nextMessages.length - 1 : 0;
    nextMessages.splice(insertIdx, 0, { role: 'system' as const, content: block });

    return {
      messages: nextMessages,
      breakdown: [
        {
          messageIndex: insertIdx,
          name: meta.injectMode === 'found' ? `Secret Diary (Found · ${chosen.length})` : `Secret Diary (Memory · ${chosen.length})`,
        },
      ],
    };
  }, 85);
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
          ok({ empty: true, entries: [], info: null, connections, settings, meta: DEFAULT_META });
          break;
        }
        const [entries, info, rawMeta] = await Promise.all([
          readEntries(chatId, userId),
          getChatContextInfo(chatId, userId),
          readChatMeta(chatId, userId),
        ]);

        let meta = rawMeta;
        if (meta.lastAutoAtCount === 0 && info.messageCount > 0) {
          meta = await writeChatMeta(chatId, { lastAutoAtCount: info.messageCount }, userId);
        }
        ok({ empty: false, entries, info, connections, settings, meta });
        break;
      }

      case 'sdry_save_settings': {
        const saved = await saveSettings(payload.settings || {}, userId);
        let meta = DEFAULT_META;
        if (payload.chatId) {
          const cid = String(payload.chatId);
          if (saved.autoEnabled) {
            const info = await getChatContextInfo(cid, userId);
            if (info.messageCount > 0) {
              meta = await writeChatMeta(cid, { lastAutoAtCount: info.messageCount }, userId);
            } else {
              meta = await readChatMeta(cid, userId);
            }
          } else {
            meta = await readChatMeta(cid, userId);
          }
        }
        ok({ settings: saved, meta });
        break;
      }

      case 'sdry_set_inject': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first to configure Prompt Injection.');
        const patch: Partial<ChatMeta> = {};
        if (typeof payload.injectEnabled === 'boolean') patch.injectEnabled = payload.injectEnabled;
        if (payload.injectMode === 'found' || payload.injectMode === 'memory') patch.injectMode = payload.injectMode;
        if (Array.isArray(payload.pinnedIds)) patch.pinnedIds = payload.pinnedIds.map(String);
        const meta = await writeChatMeta(chatId, patch, userId);
        ok({ meta });
        break;
      }

      case 'sdry_toggle_pin': {
        const chatId = String(payload.chatId || '');
        const entryId = String(payload.entryId || '');
        if (!chatId || !entryId) throw new Error('Missing chat or entry ID.');
        const prev = await readChatMeta(chatId, userId);
        const has = prev.pinnedIds.includes(entryId);
        const nextPins = has
          ? prev.pinnedIds.filter((id) => id !== entryId)
          : [...prev.pinnedIds, entryId];
        // Pinning an entry automatically turns Prompt Injection ON so it works in 1 tap
        const nextEnabled = has ? prev.injectEnabled : true;
        const meta = await writeChatMeta(chatId, { pinnedIds: nextPins, injectEnabled: nextEnabled }, userId);
        ok({ meta });
        break;
      }

      case 'sdry_write': {
        const chatId = String(payload.chatId || '');
        if (!chatId) throw new Error('Open a chat first to write an entry.');
        const style: EntryStyle =
          payload.style === 'monologue' || payload.style === 'letter' ? payload.style : 'diary';
        const connectionId = String(payload.connectionId || '');
        const entry = await generateDiaryEntry(chatId, style, connectionId, userId, false);
        const [entries, meta] = await Promise.all([
          readEntries(chatId, userId),
          readChatMeta(chatId, userId),
        ]);
        ok({ entry, entries, meta });
        break;
      }

      case 'sdry_check_auto': {
        const chatId = String(payload.chatId || '');
        if (!chatId) { ok({ triggered: false }); break; }
        const settings = await readSettings(userId);
        if (!settings.autoEnabled) { ok({ triggered: false }); break; }

        const lockKey = `${userId || 'local'}:${chatId}`;
        if (autoInFlight.has(lockKey)) { ok({ triggered: false }); break; }

        const [info, meta] = await Promise.all([
          getChatContextInfo(chatId, userId),
          readChatMeta(chatId, userId),
        ]);

        const count = info.messageCount;
        if (count <= 0) { ok({ triggered: false }); break; }

        if (meta.lastAutoAtCount === 0) {
          const nextMeta = await writeChatMeta(chatId, { lastAutoAtCount: count }, userId);
          ok({ triggered: false, messageCount: count, meta: nextMeta });
          break;
        }

        if (count - meta.lastAutoAtCount < settings.autoEvery) {
          ok({ triggered: false, messageCount: count, meta });
          break;
        }

        autoInFlight.add(lockKey);
        try {
          const entry = await generateDiaryEntry(chatId, settings.autoStyle, settings.connectionId, userId, true);
          const [entries, nextMeta] = await Promise.all([
            readEntries(chatId, userId),
            readChatMeta(chatId, userId),
          ]);
          ok({ triggered: true, entry, entries, messageCount: count, meta: nextMeta });
        } finally {
          autoInFlight.delete(lockKey);
        }
        break;
      }

      case 'sdry_delete': {
        const chatId = String(payload.chatId || '');
        const entryId = String(payload.entryId || '');
        const [entries, prevMeta] = await Promise.all([
          readEntries(chatId, userId),
          readChatMeta(chatId, userId),
        ]);
        const next = entries.filter((e) => e.id !== entryId);
        await writeEntries(chatId, next, userId);
        let meta = prevMeta;
        if (prevMeta.pinnedIds.includes(entryId)) {
          meta = await writeChatMeta(chatId, { pinnedIds: prevMeta.pinnedIds.filter((id) => id !== entryId) }, userId);
        }
        ok({ entries: next, meta });
        break;
      }

      default:
        break;
    }
  } catch (err) {
    fail(err);
  }
});
