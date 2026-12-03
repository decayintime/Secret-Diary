<div align="center">

# ✦ Secret Diary for Lumiverse ✦

*Every unspoken thought, unsent letter, and quiet midnight confession—tucked neatly into your Chat Composer.*

[![Lumiverse](https://img.shields.io/badge/Platform-Lumiverse_(Spindle)-b68d40?style=for-the-badge)](https://docs.lumiverse.chat)
[![Author](https://img.shields.io/badge/By-decayintime-3a5d6e?style=for-the-badge&logo=github)](https://github.com/decayintime)
[![Themes](https://img.shields.io/badge/Themes-Baroque%20%7C%20Modern%20%7C%20Noir%20%7C%20Rose-17171d?style=for-the-badge)](#4-switchable-themes)

<br />

`Chat Composer Icon` · `Diary / Monologue / Unsent Letter` · `Book Page-Turn` · `Auto-Write` · `Prompt Injection`

</div>

---

## 🕯️ What is Secret Diary?

**Secret Diary** is a private, in-character journal extension for **Lumiverse**. After an intense, tender, or chaotic scene, tap the quill icon in your **Chat Composer** (or let **Auto-Write** do it every few messages) to peek inside your character's head.

Entries stay safely outside your chat by default—or flip on **Prompt Injection** whenever you want to roleplay *finding* their diary or subtly carry their private thoughts into the scene.

---

## ✨ Features

### ⌨️ Pure Journal in Your Chat Composer
- **Zero Sidebar Tabs:** Launches straight from your Chat Composer bar (reorder or toggle anytime in **Customize composer**).
- **Uncluttered Reading View:** All configuration lives behind the compact **⚙** icon in the journal header, keeping the diary itself pure and distraction-free.
- **Optional Floating Mini-Pill:** Off by default, toggleable anytime inside **⚙ Settings**.

### 🪶 Three Truly Distinct Formats
| Format | Aesthetic & Voice |
| :--- | :--- |
| **Private Diary** | Lined journal page written later that night in candid past-tense reflection, complete with a *Left Unsaid* margin note. |
| **Unspoken Monologue** | Raw, present-tense stream-of-consciousness captured in the exact seconds after the last reply, styled as an italic quote card with a *Held Back* whisper. |
| **Unsent Letter** | Wax-sealed correspondence addressed directly to *"you"* with an opening salutation, hidden confession, signature, and a `P.S.` postscript. |

### 📌 Optional Prompt Injection (Per Chat)
Want to roleplay stumbling across your character's hidden notebook or unsent letter?
- **Toggle Per Chat:** Turn **Inject diary into chat prompt** on or off in **⚙ Settings**, or tap **📌 Inject** on any individual page to pin that exact entry into the prompt in one tap.
- **Two Injection Modes:**
  - **🔎 Found the Diary** — Lets you roleplay discovering, reading, or confronting the character about their exact private words.
  - **💭 Private Memory** — Subtly feeds their own thoughts back as inner continuity without bringing them up unprompted.
- **Clear Status Banner:** Whenever injection is active for a chat, a subtle banner appears at the top of the journal with a 1-tap **Turn Off** button.

### 📖 Two Reading Modes & Roman-Numeral Chapters
- **Book Page-Turn Mode:** Flip through entries like a real book—swipe left/right on mobile, tap `‹ Prev` / `Next ›`, or use arrow keys on desktop with smooth page-turn animations and quick **Ch. I / II / III** jump pills.
- **Scroll Mode:** Classic continuous vertical timeline with ornate Roman-numeral chapter dividers and date spans.
- **Custom Chapter Length:** Group your story into chapters every `3`, `5`, `7`, or `10` entries.

<a id="4-switchable-themes"></a>

### 🎨 4 Switchable Themes
- **Baroque** — Warm antique parchment, gilded slate-teal cloud corners, Cormorant Garamond & Cinzel typography, and a celestial sun-and-moon crest.
- **Modern** — Sleek dark glassmorphic UI with crisp sans-serif typography.
- **Noir** — Matte obsidian with fine champagne-gold double borders.
- **Rose** — Soft blush stationery with dusty-rose and burgundy ink.
- **Custom Page Art** — Upload your own JPG/PNG cloud or cherub frames in **⚙ Settings**; white backgrounds blend transparently onto light themes automatically.

### ⚡ Smart Automation & Connections
- **Auto-Write Every N Messages:** Set any interval (`3–100` messages) and preferred format (`Diary`, `Monologue`, or `Unsent Letter`).
- **Connection Profile Picker:** Choose any saved Lumiverse Connection Profile specifically for writing journal entries, or use your active default.

---

## 📦 Installation

1. Open **Settings → Extensions** in Lumiverse.
2. Click **Install from URL** and paste:
   ```text
   https://github.com/decayintime/SecretDiary-Lumiverse
   ```
3. Approve the requested permissions when prompted:

| Permission | Why it's needed |
| :--- | :--- |
| `characters` | Read character names, portraits, and personality notes |
| `chats` & `chat_mutation` | Read-only access to the last ~15 messages of your active chat |
| `images` | Display your character's portrait inside the journal header |
| `generation` | List your Connection Profiles and generate in-character entries |
| `interceptor` | Optional—only injects entries when you toggle Prompt Injection **ON** |

4. Tap the **Quill** icon in your Chat Composer bar, then tap **⚙** to pick your Theme, Connection Profile, and optional Auto-Write interval.

---

<details>
<summary><strong>📁 Repository Layout</strong></summary>

```text
SecretDiary-Lumiverse/
├── spindle.json
├── README.md
└── src/
    ├── backend.ts
    └── frontend.ts
```

</details>

## 🔒 Privacy & Safety

- Your API keys are never exposed to the extension—Lumiverse handles all provider credentials securely.
- Diary entries are stored privately per user and per chat in `spindle.userStorage` (operator-scoped safe) and are never injected into your roleplay unless you explicitly turn Prompt Injection **ON**.
- Only `Cinzel` and `Cormorant Garamond` fonts are loaded from Google Fonts for the serif themes.

---

<div align="center">

Crafted for Lumiverse by [**decayintime**](https://github.com/decayintime) ✦

</div>