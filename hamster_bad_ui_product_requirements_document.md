# Product Requirements Document (PRD): HAMSTER 🐹 — Unified Bad UI Portal & Ragebait Flow

| Metadata | Details |
| :--- | :--- |
| **Product Name** | HAMSTER (`v5.0-BADUI-BATTLE-EDITION`) |
| **Document Type** | Full Product Requirements Document (`prd.md`) |
| **Design Philosophy** | Meaningful, cohesive Bad UI flow combining r/badUIbattles mechanical ragebait with a 6-tier escalating psychological insult engine |
| **Target Deliverable** | Modular React (Vite) + HTML5 Canvas + Tailwind CSS web application with clean folder & component separation |

---

## 1. Executive Summary & Core Concept

**HAMSTER** is a deceptively clean, minimalist account registration and identity verification portal where every standard UI input control has been replaced by an over-engineered, physically hostile, or psychologically exhausting interaction inspired by viral `r/badUIbattles` mechanics.

Rather than dumping random disconnected gimmicks onto a cluttered page, HAMSTER channels the user through a **meaningful, linear 5-stage Citizen/User Verification Flow**. Each step appears deceptively simple at first glance—rendered in crisp, modern SaaS/minimalist aesthetics—before revealing an absurd mechanical hurdle paired with a **6-Level Escalating Sarcastic Commentary Engine** (120 distinct, progressively brutal developer insults).

### Core Design Pillars
1. **Deceptive Minimalism:** Clean neutral backgrounds (`#F5F6F2`, `#FFFFFF`, `#141414` dark telemetry card), crisp typography, and zero clutter—making the mechanical betrayal of each widget hit much harder.
2. **Cohesive End-to-End Flow:** Every control serves a clear step in a realistic onboarding & feedback pipeline (Identity → Date of Birth → Contact Number → Security 2FA → Satisfaction Survey & Exit).
3. **Escalating Psychological Warfare:** Every failed attempt, slip, or timeout increments a global **Frustration & Failure Counter**, advancing the Hamster Supervisor's commentary from *Level 1 (Mild Disappointment)* up to *Level 6 (Final Boss: Psychological Warfare)*.
4. **Always Escapable & Responsive:** Despite extreme mechanical friction, every stage must remain mathematically solvable and smooth at 60 FPS without freezing the browser.

---

## 2. Visual & Interaction References Analyzed

The user journey integrates four signature mechanics derived directly from the attached reference videos:

1. **Reference 1 — Rotary Dial Phone Number Input (`+1 ___ ___ ____`):**
   * Minimalist off-white background (`#F4F5F0`), clean top label `"Phone number"` on the left and `"+1"` on the right, 10 blank underline slots (`_ _ _  _ _ _  _ _ _ _`), and a realistic mechanical rotary dial with finger holes `1–9, 0` and a metallic finger stop at the 4 o'clock position.
   * **The Ragebait:** Users must click-and-drag a digit hole clockwise all the way to the metallic stop and release; the dial springs back with mechanical clicking audio before registering the digit. Slipping early cancels the digit; overshooting or rotating counter-clockwise resets the dial.
2. **Reference 2 — Gravity-Bending Physics Rating Slider (`Rating: 3 / 5`):**
   * Clean white interface with a horizontal track, bright blue circular thumb (`#1DA1F2`), live readout (`X / 5`), a mandatory checkbox (`"I confirm the rating is correct and cannot be changed once submitted"`), and a `"Submit"` button.
   * **The Ragebait:** Once the user checks the confirmation box (or attempts to fine-tune the slider), the rigid slider track turns into a **flexible elastic rope/spring**. Dragging the thumb stretches the line downward under simulated gravity, physically colliding with and pushing the confirmation checkbox text and `"Submit"` button around the screen. Submitting displays `"Rating submitted: X (*´∀`)~♥ — Click to try again"`, which resets the checkbox on click.
3. **Reference 3 — Ballistic Mortar OTP Launcher (`6-Digit Verification`):**
   * Sleek dark-grid telemetry view (`#141414`) with 6 rounded-square OTP boxes at the top, a live counter badge (`"67 OTPs entered"`), and a vertical numbered launch rail (`0` to `9`) with a red dome bumper at the top and a fire-charged plunger at the bottom.
   * **The Ragebait:** Users cannot type digits. Instead, they must hold down the mouse/touch on the bottom plunger to charge launch power and release to fire a glowing fireball up the vertical rail. The digit where the fireball peaks (or bounces off the red dome) locks into the active OTP box with orange spark particles.
4. **Reference 4 — Solar System Orbital Date of Birth Selector (`select your date of birth`):**
   * Crisp white frame with a 1px solid border, monospace typewriter font (`Courier New`), black space viewport, yellow-orange Sun offset to the left focus, white elliptical orbit path, draggable blue/green Earth, live date readout below, and a plain grey `submit` button.
   * **The Ragebait:** Dragging Earth around the Sun winds the date forward/backward one year per revolution. Clicking `submit` triggers an escalating orbital disaster (exponential speed, pulsing Sun, screen shake, glitching orbit, and panic logs) before halting abruptly to reveal real age calculations and a sarcastic cosmic verdict.

---

## 3. End-to-End User Flow Architecture

The application operates as a **5-Step Sequential Verification Pipeline** with a persistent top **Hamster Supervisor Telemetry Bar** displaying:
* Current Step (`Step 1 of 5` → `Step 5 of 5`)
* Global Failure / Slip Counter
* Current Sarcasm Tier (`Level 1` to `Level 6`)
* Live Hamster Commentary Banner (displaying the exact 120 insults)
* System Audio Toggle (`SFX: ON / MUTE`) & Emergency Accessibility Bypass (hidden behind a tiny `"I have a doctor's note"` link after 15+ failures).

### Step-by-Step Pipeline Summary

| Step | Screen Name | Core Mechanic | Primary Ragebait / Failure Triggers |
| :--- | :--- | :--- | :--- |
| **Step 1** | **Applicant Identity & CAPTCHA** | Legacy Keymap Input + Hostile Math/Logic CAPTCHA | Swaps letters (`k→g`, `a→e`, `m→n`), moving targets, and absurd math prompts that trigger the **120-Level Sarcastic Insult Engine** on every wrong answer. |
| **Step 2** | **Astronomical Date of Birth** | Reference 4: Solar System Orbital Selector | Must drag Earth around the Sun to reach exact birth year/month/day; `submit` triggers the 4-stage orbital meltdown before locking in DOB. |
| **Step 3** | **Telecom Contact Registration** | Reference 1: Mechanical Rotary Phone Dialer | Must dial all 10 digits (`555 867 5309` or user's number) by dragging each hole to the finger stop; accidental slips wipe the last digit or mock the user's coordination. |
| **Step 4** | **Two-Factor Ballistic OTP** | Reference 3: Vertical Ballistic Mortar Launcher | Must fire a 6-digit OTP (`525483` or generated code) by charging and releasing the plunger to land on exact target numbers `0–9`. |
| **Step 5** | **Experience Survey & Exit Trap** | Reference 2: Elastic Physics Rating Slider + Exit Gate | Elastic rope slider bends under gravity; checking `"I confirm"` makes the slider droop; `"Submit"` dodges until rated `5 / 5`, followed by a multi-step exit confirmation. |

---

## 4. Functional Specifications by Module

### 4.1 Module A: The 6-Level Sarcastic Insult Engine (120 Canonical Lines)
Every mistake across all 5 steps—wrong CAPTCHA answer, early rotary dial release, missed ballistic OTP digit, low slider rating, or rage-clicking—triggers `triggerHamsterInsult(context)`.

* **Escalation Logic:**
  * `0–2 errors` → **Level 1: Mild Disappointment (Lines 1–20)**
  * `3–5 errors` → **Level 2: Personal Disappointment (Lines 21–40)**
  * `6–9 errors` → **Level 3: Maximum Sarcasm (Lines 41–60)**
  * `10–14 errors` → **Level 4: Brutal Humiliation (Lines 61–80)**
  * `15–20 errors` → **Level 5: Absolute Ragebait (Lines 81–100)**
  * `21+ errors` → **Level 6: Final Boss — Psychological Warfare (Lines 101–120)**
* **Non-Repeating Shuffle Queue:** Within each active level, lines are drawn from a shuffled pool so the user never sees the exact same insult twice in a row.
* **Complete Insult Database (Must Preserve Exact Wording):**

#### Level 1 — Mild Disappointment (1–20)
1. The hamster expected better. Unfortunately, it was wrong.
2. Interesting answer. Completely incorrect, but interesting.
3. Are you sure you attended mathematics class?
4. Even the loading screen understands this better.
5. Your calculator would like to resign.
6. That answer needs emotional support.
7. The hamster blinked twice. It still doesn't understand your answer.
8. We admire your confidence. Not your mathematics.
9. Almost impressive. Not correct, though.
10. Have you tried thinking before submitting?
11. Your answer has been rejected with absolutely no hesitation.
12. Mathematics just unfollowed you.
13. That was certainly one of the answers ever submitted.
14. We expected a number. We got a tragedy.
15. Your brain appears to be buffering.
16. The hamster is trying very hard not to laugh.
17. Please don't tell your mathematics teacher about this.
18. A bold attempt. A terrible result.
19. Even random guessing has standards.
20. The CAPTCHA says no. The hamster agrees.

#### Level 2 — Personal Disappointment (21–40)
21. The hamster has reviewed your work. It is disappointed.
22. We have officially lowered our expectations.
23. Your answer made the equation more complicated.
24. Are you solving mathematics or negotiating with it?
25. The calculator has stopped cooperating.
26. Three brain cells entered. None returned.
27. Your confidence is doing all the heavy lifting.
28. We are beginning to question your species.
29. The hamster solved this in its sleep. Just saying.
30. Your answer is mathematically unemployed.
31. This is why calculators have trust issues.
32. You have disappointed an animal that runs in a wheel.
33. The equation is requesting a different human.
34. Your answer has been sent to the recycling bin.
35. We tried to understand your logic. We couldn't.
36. Somewhere, a mathematics teacher just felt a disturbance.
37. Even the CAPTCHA is embarrassed for you.
38. Your answer needs a software update.
39. The hamster would like to speak to your academic supervisor.
40. We are no longer asking for excellence. Just basic survival.

#### Level 3 — Maximum Sarcasm (41–60)
41. Math has left the chat.
42. At this point, the CAPTCHA is not testing you. It is studying you.
43. We have seen better calculations on a broken microwave.
44. Your answer has achieved a new level of incorrectness.
45. Did you calculate that using your horoscope?
46. The equation is simple. Your relationship with it isn't.
47. Please stop. The numbers are getting uncomfortable.
48. The hamster just filed a complaint against your brain.
49. Your answer is so wrong it deserves its own degree.
50. Congratulations! You have confused a computer.
51. We would explain the answer, but we fear it would hurt.
52. Your mathematics teacher just woke up screaming.
53. The only thing integrating here is your frustration.
54. You have successfully divided zero from common sense.
55. We asked for mathematics. You delivered performance art.
56. Your answer has been rejected by the laws of physics.
57. Even Google would say, "Did you mean something else?"
58. The hamster has officially lost faith in humanity.
59. We are considering replacing you with a potato.
60. Your brain's free trial has expired.

#### Level 4 — Brutal Humiliation (61–80)
61. We made the question easier. You made it harder.
62. The question is crying. Not because it's difficult. Because of you.
63. Your calculator is now displaying a resignation letter.
64. You have managed to make zero look intelligent.
65. The hamster has requested a transfer to another website.
66. We are running out of ways to say you're wrong.
67. This isn't a CAPTCHA anymore. It's an intervention.
68. Your answer has been classified as a mathematical emergency.
69. A random number generator would outperform this.
70. We lowered the bar. You brought a shovel.
71. The equation is considering legal action.
72. You have turned a simple problem into a historical disaster.
73. We have contacted the mathematics department. They declined.
74. Please stop submitting. The hamster is getting second-hand embarrassment.
75. Even your keyboard is questioning your decisions.
76. The answer was wrong before you finished typing it.
77. Your brain and mathematics are currently in a long-distance relationship.
78. We are not angry. We are just disappointed. Very, very disappointed.
79. You have achieved something previously thought mathematically impossible: being this wrong.
80. The hamster would rather eat its keyboard.

#### Level 5 — Absolute Ragebait (81–100)
81. ARE YOU EVEN READING THE QUESTION?
82. WE MADE IT EASIER. HOW MUCH EASIER DO YOU WANT IT?
83. THE HAMSTER IS NOW THE SMART ONE IN THIS ROOM.
84. PLEASE STOP. WE ARE BEGGING YOU.
85. YOU HAVE FAILED A QUESTION THAT DOESN'T EVEN HAVE AN ANSWER.
86. Your last two brain cells are fighting for third place.
87. We have officially run out of educational resources.
88. The CAPTCHA has requested psychological counselling.
89. You are the reason calculators have an off button.
90. We could give you the answer. You would probably get that wrong too.
91. Your performance has been forwarded to the Department of Disappointment.
92. The hamster has stopped running. It has lost hope.
93. THIS IS NOT A MATH PROBLEM ANYMORE. IT IS A YOU PROBLEM.
94. We are considering making the CAPTCHA harder just for you.
95. You have successfully annoyed an algorithm.
96. Your answer has broken our confidence in online education.
97. Even the error message is tired of you.
98. We would say try again, but we both know how this ends.
99. You have unlocked the achievement: Professional Wrong Answer Generator.
100. PLEASE. THE HAMSTER HAS A FAMILY.

#### Level 6 — Final Boss: Psychological Warfare (101–120)
101. We changed the question because we felt sorry for you. You're welcome.
102. This question is now easier than breathing. Please don't disappoint us.
103. The hamster has officially taken over your mathematics exam.
104. We are no longer checking your answer. We are checking your patience.
105. You have been promoted from user to research subject.
106. Our developers are now studying your submission patterns.
107. The CAPTCHA is asking US whether you're human.
108. We have consulted three calculators. All three refused to comment.
109. Your answer was so unexpected that we had to restart the server.
110. We would give you another chance, but our hamster has veto power.
111. You have unlocked CAPTCHA difficulty: WHY ARE YOU STILL HERE?
112. Even the website wants you to leave.
113. We made this question for beginners. You have made it a documentary.
114. At this point, your mouse deserves a break.
115. The hamster has filed for early retirement.
116. Your persistence is admirable. Your accuracy is fictional.
117. We have decided to replace this CAPTCHA with a mirror.
118. The answer is still wrong. Somehow, so is your confidence.
119. You are now officially the final boss of our error messages.
120. ACCESS DENIED. THE HAMSTER HAS PERSONALLY REJECTED YOU.

---

### 4.2 Module B: Step 1 — Identity & Hostile Math/Logic CAPTCHA
* **UI Layout:** Minimalist card asking for Full Name and a Human Verification Challenge.
* **Hostile Mechanics:**
  1. **Alphabet Substitution Trap:** Typing in the Name field silently swaps select keys (`k → g`, `a → e`, `m → n`, `s → c`, `r → l`) unless the user notices and toggles a tiny `"Disable Legacy Layout"` switch hidden in the card footer.
  2. **Escalating Math & Logic CAPTCHA:**
     * *Attempt 1:* `"Calculate: 7 × 8 + 4"` — regardless of typing `60`, the system rejects the first submission with Line #11 (`"Your answer has been rejected with absolutely no hesitation."`) and mutates the question.
     * *Attempt 2:* `"What is 144 ÷ 12 + √81?"` (`21`).
     * *Attempt 3+: (Pity Mode — Lines 101–102):* `"We changed the question because we felt sorry for you. What is 2 + 2?"` (`4`).
     * *Bonus Trick Prompt:* `"Select all squares containing an invisible hamster"` (a 3×3 blank white grid where clicking any square works after 2 failures).
* **Advancement Condition:** Solving the active CAPTCHA unlocks **Step 2: Date of Birth**.

---

### 4.3 Module C: Step 2 — Solar System Orbital DOB Calculator (Reference 4)
* **Visual Fidelity:**
  * White panel (`#FFFFFF`), 1px solid border (`#9CA3AF`), monospace font (`Courier New`).
  * Header: `select your date of birth`
  * Black rectangular space canvas (`#000000`) with a white elliptical orbit path (`strokeStyle = #FFFFFF`), a textured yellow-orange Sun offset to the left focus, and a small blue-green Earth sprite on the ellipse.
  * Date readout centered underneath (e.g., `April 30, 1998`) and a plain grey `submit` button.
* **Interactive Physics & Ragebait:**
  * **Orbital Dragging:** Users click and drag Earth around the Sun. Each full $360^\circ$ clockwise rotation advances the date by 1 year (`365.25` days); counter-clockwise rewinds backward in time. Moving the cursor off the orbit ring causes Earth to slip slightly, triggering a mild sarcastic remark.
  * **4-Stage Submission Meltdown:** Clicking `submit` initiates a dramatic sequence:
    * *Stage 1 (0–1.0s):* `"Calculating your age... Measuring revolutions Earth has completed since your arrival."`
    * *Stage 2 (1.0–2.2s):* Exponential orbital speed increase, pulsing Sun radius, subtle container shake, dashed/glitching orbit line, and flickering date readout.
    * *Stage 3 (2.2–3.5s):* High-speed motion trails, astronomical panic messages (`"WARNING: YOUR EXISTENCE HAS DISTURBED THE PLANETARY BALANCE."`, `"NASA HAS BEEN NOTIFIED. THEY HAVE DECLINED TO RESPOND."`, `"The hamster is currently negotiating with the Sun."`).
    * *Stage 4 (3.5s+):* Abrupt halt displaying accurate calculated statistics (Exact Age in Years/Months/Days, Total Days Alive, Approx. Hours Slept, Mondays Survived, Earth Orbits Completed) plus `"Proceed to Phone Verification →"` and `"RECALCULATE MY EXISTENCE"`.

---

### 4.4 Module D: Step 3 — Mechanical Rotary Phone Dialer (Reference 1)
* **Visual Fidelity:**
  * Warm off-white backdrop (`#F4F5F0`), header `"Phone number"` on top-left and `"+1"` on top-right.
  * 10 individual bottom-bordered digit slots (`_ _ _   _ _ _   _ _ _ _`).
  * Circular rotary dial rendered on `<canvas>` with outer metallic bezel, inner number plate, 10 circular finger holes (`1` at ~2 o'clock counter-clockwise around to `0` at ~5 o'clock), and a fixed angled finger stop bar at ~4 o'clock.
* **Interactive Physics & Ragebait:**
  * **Click-and-Drag Mechanics:** User presses down inside one of the 10 digit holes (`1–9, 0`) and drags clockwise around the center pivot until the hole hits the metallic finger stop.
  * **Spring-Back & Click Audio:** On mouseup at the stop, the dial animates smoothly back to rest while playing synthesized mechanical rotary ratchet clicks proportional to the digit value (`1` = 1 click, `0` = 10 clicks), and appends the digit to the next underline slot.
  * **Hostile Edge Cases:**
    * Releasing the mouse *before* reaching the finger stop cancels the digit and triggers an insult (`"Almost impressive. Not correct, though."`).
    * Dragging counter-clockwise or letting the cursor slip out of the hole mid-turn snaps the dial back and erases the previously entered digit if the user fails 3 times in a row.
    * Includes a subtle `"Clear Last Digit"` button (which requires holding for 1.5 seconds to confirm).
* **Advancement Condition:** Filling all 10 digits unlocks the `"Verify Phone Number →"` button to enter **Step 4**.

---

### 4.5 Module E: Step 4 — Ballistic Mortar OTP Launcher (Reference 3)
* **Visual Fidelity:**
  * Dark architectural grid theme (`#141414` background with subtle `#222222` grid lines).
  * Top row of 6 rounded-square digit boxes (`48×56px`) with glowing orange active border (`#F97316`) and green success border (`#22C55E`) upon completion.
  * Top-right pill badge showing live attempt telemetry (`"67 OTPs entered"`).
  * Central vertical launch track labeled `0` at the bottom up to `9` near the top, capped by a red semi-circular dome bumper (`#EF4444`), and a tapered launch plunger at the base containing a glowing orange/yellow fireball orb.
* **Interactive Physics & Ragebait:**
  * **Display Target Code:** A simulated SMS banner displays the required 6-digit OTP (e.g., `525483`), which expires and regenerates a new 6-digit code every **45 seconds** if the user is too slow.
  * **Charge & Launch:** Holding down the mouse/touch on the bottom plunger compresses the launch bar and charges upward velocity (indicated by a subtle flame glow). Releasing fires the fireball up the numbered track under gravity deceleration.
  * **Digit Capture & Particle Burst:** The highest number notch reached (or the notch where the projectile settles after bouncing off the red dome) triggers an orange spark particle burst and locks that digit into the active OTP box.
  * **Wrong Digit Penalty:** If the landed digit does *not* match the expected digit of the target OTP, the box flashes red, triggers the next insult from the 120-line Hamster Engine, and clears either the wrong box (or the entire sequence if the user is in Level 5–6 sarcasm).
* **Advancement Condition:** Matching all 6 OTP digits turns all 6 boxes green and advances to **Step 5**.

---

### 4.6 Module F: Step 5 — Gravity-Bending Physics Rating Slider & Exit Trap (Reference 2)
* **Visual Fidelity:**
  * Clean white container (`#FFFFFF`) with `"Rating"` on the left, live `"3 / 5"` readout on the right, horizontal track, and bright blue circular handle (`#1DA1F2`).
  * Below the track: checkbox `"I confirm the rating is correct and cannot be changed once submitted"` and a rectangular `"Submit"` button.
* **Interactive Physics & Ragebait:**
  * **Verlet / Quadratic Bezier Rope Simulation:** Once the user checks the confirmation box, the horizontal slider track loses structural rigidity and becomes an elastic cable anchored at both ends.
  * **Gravity & Collision:** Pulling the blue handle downward stretches the cable into a deep V-curve; the heavy blue orb physically collides with the bounding boxes of the confirmation text and `"Submit"` button, pushing and tilting them around the viewport!
  * **Rating Enforcement:** Attempting to click `"Submit"` while the rating is `< 5 / 5` causes the `"Submit"` button to scoot sideways and triggers a Hamster insult (`"We have officially lowered our expectations."` / `"The hamster expected better."`).
  * **Submission Loop & Final Exit:** Submitting at `5 / 5` opens the completion overlay (`"Rating submitted: 5 (*´∀`)~♥"`), unlocks the **Final Hamster Psychological Evaluation Dossier** (summarizing total time wasted, total insults endured, highest sarcasm level reached, and final Hamster IQ verdict), and provides a clean `"Exit & Reset Portal"` option (plus `beforeunload` warning while mid-test).

---

## 5. Audio & Technical Architecture

### 5.1 Synthesized Web Audio Engine (Zero External Dependencies)
To ensure 100% reliability without broken external MP3 links, all sound effects are generated via the browser's native **Web Audio API** (with a prominent Mute/Unmute toggle):
1. **Hamster Squeak / Chirp:** High-pitched dual-oscillator frequency sweep (`1800Hz → 2600Hz → 2100Hz`) triggered on failures, insults, and step transitions.
2. **Rotary Dial Ratchet Click:** Crisp short noise/square-wave impulse (`8ms`) fired for every digit tick as the rotary dial returns.
3. **Ballistic Mortar Fireball Whoosh & Spark:** Filtered white-noise sweep on launch + metallic chime on digit lock.
4. **Orbital Alarm Hum:** Low sawtooth pulse during Step 2's solar system meltdown.

### 5.2 Modular React Technical Structure (`src/`)
* **Framework & Build:** React 18+ with Vite (`package.json`, `vite.config.js`, `index.html` entry point).
* **Styling:** Tailwind CSS (configured locally via PostCSS/Vite) + modular CSS rules (`src/index.css`) for monospace retro framing, dark grid background, and keyframe micro-shakes.
* **Folder & File Separation:**
  * `src/data/insults.js` — All 120 canonical Hamster insults organized by Tiers 1–6.
  * `src/utils/audioEngine.js` — Zero-dependency Web Audio API synthesizer (hamster squeak, rotary clicks, mortar whoosh/spark, orbital alarm hum).
  * `src/hooks/useHamsterSupervisor.js` — Shared failure counter, escalation tier logic, non-repeating shuffle queue, and audio/bypass controls.
  * `src/components/SupervisorBar.jsx` — Persistent top telemetry bar (step indicator, failure counter, sarcasm tier, insult banner, mute toggle, emergency doctor's note bypass).
  * `src/components/steps/Step1IdentityCaptcha.jsx` — Applicant Identity input with legacy keymap trap & escalating math/logic + invisible hamster CAPTCHA.
  * `src/components/steps/Step2OrbitalDob.jsx` — Solar System Orbital DOB `<canvas>` selector & 4-stage orbital meltdown sequence.
  * `src/components/steps/Step3RotaryPhone.jsx` — Mechanical Rotary Phone Dialer `<canvas>` with spring-back physics and ratchet audio.
  * `src/components/steps/Step4BallisticOtp.jsx` — Dark-grid Ballistic Mortar OTP Launcher `<canvas>`, expiring SMS code, and spark particle burst.
  * `src/components/steps/Step5ElasticRating.jsx` — Gravity-Bending Physics Rating Slider `<canvas>` with Verlet/Bezier elastic rope collision, dodging Submit button, and Final Hamster Psychological Evaluation Dossier.
  * `src/App.jsx` — Top-level 5-step sequential verification pipeline orchestrator and `beforeunload` exit trap.
* **Rendering:** Dedicated HTML5 `<canvas>` instances inside isolated React step components (`useRef` + `useEffect` animation loops) for Steps 2, 3, 4, and 5.
* **Performance:** `requestAnimationFrame` loops cleanly mount/unmount with each active step component so CPU/GPU usage remains minimal.

---

## 6. Acceptance Criteria

1. **All 120 Insults Included Verbatim:** Every single insult from `1` to `120` across Levels 1–6 is present in the codebase and surfaces progressively as user failures accumulate.
2. **All 4 Reference Mechanics Playable:**
   * Rotary dial rotates clockwise to the finger stop and springs back to enter digits.
   * Elastic rating slider bends under gravity and pushes surrounding UI elements.
   * Ballistic mortar launcher fires a fireball up a `0–9` vertical rail to enter a 6-digit OTP.
   * Solar system DOB selector allows dragging Earth around the Sun and executes the 4-stage orbital meltdown on submit.
3. **Cohesive Flow & Escapability:** Users can progress cleanly from Step 1 through Step 5, view their final failure & sarcasm summary, mute audio at any time, and reset/exit without crashing the tab.