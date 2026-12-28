# Kickana (キックかな) — 16-Bit Japanese Learning RPG

A mobile-first, 16-bit retro side-scrolling educational action-quiz RPG written in **100% pure vanilla JavaScript, HTML5 Canvas, and CSS** — no build tools, no frameworks, and no cloud accounts required.

---

## Features
* **Quest Mode (Side-Scrolling Action Loop):** Auto-scroll across 4 multi-layer feudal Japan parallax biomes (*Emerald Bamboo Grove*, *Misty Mountain Shrine*, *Lantern Castle Town*, *Crimson Torii Pass*). Characters enter with slow-motion drama, Japanese pronunciation, and a top countdown timer bar (configurable 30s Novice → 20s Adept → 10s *True Mastered*).
* **Samurai & Ninja Playable Skins:** Toggle instantly between the **Wandering Samurai** (crimson kabuto + heavy katana cleave) and **Shadow Ninja** (indigo shinobi + swift cyan cross-slash) right on the Level Select screen.
* **Classic Fighting-Game KO Echo:** Slicing a character splits it in half while its spoken Japanese syllable repeats in a fading echo loop.
* **Hearts, Mid-Stage Pickups & Persistent Bonus Hearts:** Every level starts with 3 base hearts; losing all 3 returns to Stage Select. Collect mid-stage shrine hearts or earn flawless clears to stack up to 3 persistent Bonus Hearts that carry across levels.
* **Mid-Stage Mini-Bosses & End-of-Stage Bosses:** Slice full vocabulary words (added to your Dojo Scroll Archive!) and conversational Japanese sentences.
* **Training Dojo (Spaced Repetition SRS):** Study 55 curated Hiragana, Katakana, and Kanji with visual memory hooks, audio recall drills, Leitner boxes (0–5), and collected Mini-Boss word quizzes.
* **Built-In Cache + Plain `.txt` Save System:** Progress auto-saves in your browser (`localStorage`), and you can export or import a human-readable `KICKANA1|...` `.txt` save file anytime to back up or transfer between devices.

---

## Quick Start (Play Offline Anywhere)
* **Easiest way (Zero Setup):** Download or open [`kickana-standalone.html`](./kickana-standalone.html) directly in any phone or desktop browser.
* **Local Dev Server (Modular Source):**
  ```bash
  node server.js
  # Open http://localhost:8080
  ```
* **Run Tests / Repack Standalone HTML:**
  ```bash
  bun test
  bun run pack
  ```

---

## Project Structure
```text
kickana/
├── index.html               # Modular pure-JS game entry
├── kickana-standalone.html  # Single-file 100% offline playable build
├── css/retro.css            # 16-bit mobile-first portrait styling
├── js/
│   ├── app.js               # Router & built-in cache controller
│   ├── curriculum.js        # 55 chars (Hiragana/Katakana/Kanji), 4 worlds, 12 stages, bosses
│   ├── sprites.js           # 16-bit pixel art sprites, hearts & parallax biomes
│   ├── animations.js        # 60fps battle VFX, glyph splitting & KO echo rings
│   ├── audio.js             # Web Audio pentatonic chiptune SFX/BGM + Japanese TTS echo
│   ├── dojoSrs.js           # Leitner SRS scheduler & confusion-pair distractors
│   ├── questEngine.js       # Pure Quest Mode state machine
│   ├── saveSystem.js        # localStorage cache + KICKANA1 .txt export/import
│   ├── uiMainMenu.js        # Simplified Main Menu with hero showcase & skin toggle
│   ├── uiJapanOverworld.js  # Stylized 16-bit Japan Overworld (Zone Select)
│   ├── uiZoneMap.js         # DKC2-inspired vertical Zone Overworld (Stage Select)
│   ├── uiQuest.js           # Quest combat HUD & thumb choice buttons
│   ├── uiDojo.js            # Training Dojo hub & Scroll Archive
│   └── uiSaveModal.js       # Save & Load .txt modal
├── scripts/pack-standalone.mjs
├── server.js
└── tests/save-and-pure-js.test.js
```
