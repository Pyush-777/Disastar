# HAMSTER 🐹 — Unified Bad UI Portal & Ragebait Flow

**Hindustan Administration Ministry for Systematic Torture & Emotional Regret**

A deceptively clean, hostile account registration and citizen verification portal inspired by `r/badUIbattles`. Every standard input control has been replaced with an over-engineered, physically hostile, or psychologically exhausting interaction—backed by a **6-Level Escalating Sarcastic Insult Engine (120 canonical lines)** and a **zero-dependency Web Audio API synthesizer**.

> **Demo Video:** [Watch the Project Demo on Google Drive](https://drive.google.com/file/d/1Pz8klR-TyAAVrMCjok-u5n7psn4HNM0R/view?usp=sharing)

---

## Features & 8-Stage Verification Pipeline

1. **Step 1 — Hostile Login & CAPTCHA (`Step1IdentityCaptcha.jsx`)**
   - Legacy keymap substitution trap, Backspace sabotage, evasive verification checkbox, and a 99% Yo-Yo login progress bar.
2. **Step 2 — Solar System Orbital Date of Birth (`Step2OrbitalDob.jsx`)**
   - Drag Earth around the Sun on an HTML5 `<canvas>` (`1 revolution = 1 year`) and survive a 4-stage orbital meltdown to calculate your exact age.
3. **Step 3 — Sponsored Ad Intermission (`StepAudioVirusTrap` in `PostRatingPages.jsx`)**
   - Appears unexpectedly when proceeding toward Phone Verification: features decoy `×` close buttons that spawn popups, a fake hair strand overlay, an alarm jingle, and a camouflaged `close` button.
4. **Step 4 — Mechanical Rotary Phone Dialer (`Step3RotaryPhone.jsx`)**
   - 1958-style `<canvas>` rotary dial—drag each digit hole clockwise to the finger stop and listen to synthesized mechanical ratchet clicks as it springs back.
5. **Step 5 — Ballistic Mortar 2FA OTP (`Step4BallisticOtp.jsx`)**
   - Dark-grid `<canvas>` mortar launcher where you hold and release the plunger to fire a glowing orb up a `0–9` rail and lock in a 6-digit OTP (codes start with `994` and expire every 45 seconds).
6. **Step 6 — Gravity-Bending Elastic Rating Slider (`Step5ElasticRating.jsx`)**
   - Reverse-polarity rating slider (`0–5`) that resets to `0` if dragged right, then turns into a gravity-sagging elastic rope that physically nudges the confirmation checkbox and dodging Submit button.
7. **Step 7 — Combined Citizen Details & Registration Form (`DetailsGauntletPage` in `PostRatingPages.jsx`)**
   - A single long scrollable form combining 7 sequential sections:
     1. **Citizen Identity & Recovery Contact:** 7-second auto-clear timer (typing digits in Name wipes all fields).
     2. **Legal Country, State & District of Residence:** 120+ countries, cascading states, and districts—all chaos-sorted by their **2nd letter** with zero search.
     3. **Account Security Passphrase:** 11 escalating, moving-goalpost password rules.
     4. **Humanity & Maths Verification:** Hit exactly `42` using only `+7`, `-3`, and `×2` (exceeding `±200` resets to `0`).
     5. **Ministry Terms & Conditions:** 15 dense legal sections in a `260px` box; scrolling faster than `50px` per tick resets you to Section 1.
     6. **Anti-Bot Digital Signature:** Mirrored red cursor arena where X and Y mouse axes are inverted.
     7. **Final Application Submission:** Locate the hidden invisible `Submit Application` button to finish.
8. **Step 8 — Sarcastic Survival Certificate (`SurvivalPage` in `PostRatingPages.jsx`)**
   - Displays your final Citizen Torture Dossier & Registration Receipt (submitted profile, jurisdiction, time wasted, total mistakes, peak sarcasm tier, and blind submit clicks) with a portal reset option.

---

## Core Systems

- **6-Tier Insult Engine (`src/data/insults.js` & `src/hooks/useHamsterSupervisor.js`):** 120 canonical insults escalating from *Level 1 (Mild Disappointment)* to *Level 6 (Final Boss: Psychological Warfare)* with a non-repeating shuffle queue and an emergency Doctor's Note bypass after 15+ errors.
- **Zero-Dependency Audio Engine (`src/utils/audioEngine.js`):** Synthesizes hamster squeaks, rotary ratchet clicks, mortar whooshes/sparks, orbital alarms, and ad sirens via the native Web Audio API (with a `SFX: ON / MUTE` toggle in `SupervisorBar.jsx`).

---

## Tech Stack

- **Frontend:** React 18, Vite 6
- **Styling:** Tailwind CSS 3, custom CSS (`src/index.css`)
- **Graphics & Audio:** HTML5 `<canvas>`, Web Audio API

---

## Project Structure

```text
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── components/
    │   ├── Footer.jsx
    │   ├── SupervisorBar.jsx
    │   └── steps/
    │       ├── Step1IdentityCaptcha.jsx
    │       ├── Step2OrbitalDob.jsx
    │       ├── Step3RotaryPhone.jsx
    │       ├── Step4BallisticOtp.jsx
    │       ├── Step5ElasticRating.jsx
    │       └── PostRatingPages.jsx
    ├── data/
    │   └── insults.js
    ├── hooks/
    │   └── useHamsterSupervisor.js
    └── utils/
        └── audioEngine.js
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and `npm`

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start the Vite development server
npm run dev
```

### Production Build

```bash
# Build for production (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```
