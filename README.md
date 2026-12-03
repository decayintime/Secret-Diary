<div align="center">

# ✦ Secret Diary for Lumiverse ✦

*Every unspoken thought, unsent letter, and quiet midnight confession—kept safely outside your chat.*

[![Lumiverse](https://img.shields.io/badge/Platform-Lumiverse_(Spindle)-b68d40?style=for-the-badge)](https://docs.lumiverse.chat)
[![Author](https://img.shields.io/badge/By-decayintime-3a5d6e?style=for-the-badge&logo=github)](https://github.com/decayintime)
[![Themes](https://img.shields.io/badge/Themes-Baroque%20%7C%20Modern%20%7C%20Noir%20%7C%20Rose-17171d?style=for-the-badge)](#4-switchable-themes)

<br />

`Private Diary` · `Unspoken Monologue` · `Unsent Letter` · `Book Page-Turn` · `Auto-Write`

</div>

---

## 🕯️ What is Secret Diary?

**Secret Diary** is a private, in-character journal extension for **Lumiverse**. After an intense, tender, or chaotic scene, tap **Write** (or let **Auto-Write** do it for you every few messages) to peek inside your character's head—without ever polluting your actual chat history or confusing the bot.

All settings live neatly inside the **Diary** sidebar Drawer Tab, keeping the journal overlay itself pure, quiet, and uncluttered.

---

## ✨ Features

### 🪶 Three Truly Distinct Formats
| Format | Aesthetic & Voice |
| :--- | :--- |
| **Private Diary** | Lined journal page written later that night in candid past-tense reflection, complete with a *Left Unsaid* margin note. |
| **Unspoken Monologue** | Raw, present-tense stream-of-consciousness captured in the exact seconds after the last reply, styled as an italic quote card with a *Held Back* whisper. |
| **Unsent Letter** | Wax-sealed correspondence addressed directly to *"you"* with an opening salutation, hidden confession, signature, and a `P.S.` postscript. |

### 📖 Two Reading Modes & Roman-Numeral Chapters
- **Book Page-Turn Mode:** Flip through entries like a real journal—swipe left/right on mobile, tap `‹ Prev` / `Next ›`, or use arrow keys on desktop with smooth page-turn animations and quick chapter jump pills.
- **Scroll Mode:** Classic continuous vertical timeline with ornate **Chapter I, II, III…** dividers and date spans.
- **Custom Chapter Length:** Group your story into chapters every `3`, `5`, `7`, or `10` entries.

### 🎨 4 Switchable Themes
Switching themes smoothly transitions both the journal and the draggable floating `✦ Diary` mini-pill:
- **Baroque** — Warm antique parchment, gilded slate-teal cloud corners, Cormorant Garamond & Cinzel typography, and a celestial sun-and-moon crest.
- **Modern** — Sleek dark glassmorphic UI with crisp sans-serif typography.
- **Noir** — Matte obsidian with fine champagne-gold double borders.
- **Rose** — Soft blush stationery with dusty-rose and burgundy ink.
- **Custom Page Art** — Upload your own JPG/PNG cloud or cherub frames in the Drawer Tab; white backgrounds blend transparently onto light themes automatically.

### ⚡ Smart Automation & Connections
- **Auto-Write Every N Messages:** Set any interval (`3–100` messages) and preferred format (`Diary`, `Monologue`, or `Unsent Letter`). When a new entry is written in the background, a subtle pink dot lights up on your floating mini-pill.
- **Connection Profile Picker:** Choose any saved Lumiverse Connection Profile specifically for writing diary entries, or fall back to your active default.
- **Zero Context Pollution & Operator-Safe:** Entries are stored privately per user and per chat in `spindle.userStorage`, and all backend calls explicitly forward `userId` and `frontendSessionId`.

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

4. Open the **Diary** sidebar tab to pick your **Theme**, **Connection Profile**, and optional **Auto-Write** interval—then tap the floating **✦ Diary** mini-pill anytime.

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

## 🔒 Privacy

- Your API keys are never exposed to the extension—Lumiverse handles all provider credentials securely.
- Diary entries are stored locally in your Lumiverse instance's isolated `userStorage` and are never injected into your roleplay chats.
- Only `Cinzel` and `Cormorant Garamond` fonts are loaded from Google Fonts for the serif themes.

---

<div align="center">

Crafted for Lumiverse by [**decayintime**](https://github.com/decayintime) ✦

</div>
