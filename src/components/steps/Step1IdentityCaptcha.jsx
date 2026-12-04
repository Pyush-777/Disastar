import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

const KEY_SWAP_MAP = {
  k: 'g',
  a: 'e',
  s: 'z',
  m: 'n',
  u: 'o',
  e: 'a',
  K: 'G',
  A: 'E',
  S: 'Z',
  M: 'N',
  U: 'O',
  E: 'A',
};

const BACKSPACE_JUNK = ['z', 'lol', '?', 'x', 'ugh'];

const SHIFTING_PASSWORD_RULES = [
  'Rule: Must contain at least 1 uppercase letter and mild existential dread.',
  'Rule: Must NOT contain the letter "e" (unless we decide otherwise in 4 chars).',
  'Rule: Must include at least 2 numbers representing your failed attempts.',
  'Rule: Must contain a special symbol that expresses silent disappointment.',
  'Rule: Actually, any length works—we were just testing your compliance.',
];

const DODGE_TAUNTS = [
  (n) => `Too slow, ${n}. Are your fingers lagging?`,
  (n) => `Missed it, ${n}! Have you considered upgrading your mouse hand?`,
  (n) => `Nice lunge, ${n}. That checkbox has better reflexes than you.`,
  (n) => `Almost! Just kidding, ${n}, you weren't even close.`,
];

export default function Step1IdentityCaptcha({ onComplete, triggerInsult }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [legacyLayout, setLegacyLayout] = useState(true);

  const [atAttempts, setAtAttempts] = useState(0);
  const [trustLevel, setTrustLevel] = useState(4);
  const [showPassword, setShowPassword] = useState(false);

  // Live Supervisor Banner (PRD 3.1) directly above the login card
  const firstName = fullName.trim().split(/\s+/)[0] || 'Applicant';
  const [supervisorRoast, setSupervisorRoast] = useState(
    'Verify humanity! Do maths study! Oh look, another human who thinks they can fill out a form. Good luck!'
  );
  const [shakeTick, setShakeTick] = useState(0);

  // Evasive "I solemnly swear..." control state (PRD 3.3)
  const swearContainerRef = useRef(null);
  const swearBtnRef = useRef(null);
  const [dodgeQuota] = useState(() => 2 + Math.floor(Math.random() * 3)); // N = 2..4
  const [dodgeCount, setDodgeCount] = useState(0);
  const [swearVerified, setSwearVerified] = useState(false);
  const [swearTransform, setSwearTransform] = useState({ x: 0, y: 0, rot: 0 });
  const lastDodgeAtRef = useRef(0);

  // 99% Yo-Yo Login Progress Bar state (PRD 3.4)
  const [loginPhase, setLoginPhase] = useState('idle'); // 'idle' | 'running' | 'resolved'
  const [progressPct, setProgressPct] = useState(0);
  const [progressStatus, setProgressStatus] = useState('');
  const [etaText, setEtaText] = useState('4m 59s');
  const [isPanicBar, setIsPanicBar] = useState(false);
  const [heartbreaks, setHeartbreaks] = useState(0);
  const [enduranceSeconds, setEnduranceSeconds] = useState(0);
  const [boostClicks, setBoostClicks] = useState(0);
  const [formError, setFormError] = useState('');

  const showTimerRef = useRef(null);
  const yoYoTimersRef = useRef([]);
  const boostClicksRef = useRef(0);

  const roastUser = (text, context = 'Login Portal') => {
    setSupervisorRoast(text);
    setShakeTick((t) => t + 1);
    triggerInsult(context, { countError: false, silent: true, customText: text });
  };

  useEffect(() => {
    return () => {
      if (showTimerRef.current) clearTimeout(showTimerRef.current);
      yoYoTimersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  // Endurance 120s timer when login Yo-Yo bar is active
  useEffect(() => {
    if (loginPhase !== 'running') return;
    const iv = setInterval(() => {
      setEnduranceSeconds((s) => {
        const next = s + 1;
        if (next >= 120) {
          setLoginPhase('resolved');
          setProgressPct(100);
          setIsPanicBar(false);
          setProgressStatus(`Welcome, ${firstName}. Endurance threshold (120s) survived.`);
          audioEngine.playMortarSpark(true);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(iv);
  }, [loginPhase, firstName]);

  // Helper to update trust telemetry between 0% and 9%
  const bumpTrustTelemetry = () => {
    setTrustLevel(Math.floor(Math.random() * 10));
  };

  // A. Full Name Hostile Keyboard Driver™ (PRD 3.2A)
  const handleNameKeyDown = (e) => {
    if (!legacyLayout) return;

    const input = e.currentTarget;
    const start = input.selectionStart ?? fullName.length;
    const end = input.selectionEnd ?? fullName.length;

    // Backspace Sabotage (~45% chance)
    if (e.key === 'Backspace') {
      if (Math.random() < 0.45) {
        e.preventDefault();
        const junk = BACKSPACE_JUNK[Math.floor(Math.random() * BACKSPACE_JUNK.length)];
        setFullName((prev) => prev + junk);
        bumpTrustTelemetry();
        audioEngine.playKeyBetrayalBuzz();
        roastUser(
          `Nice Backspace, ${firstName}. We appended "${junk}" for emotional support.`,
          'Backspace Sabotage'
        );
      }
      return;
    }

    // Letter Substitution (~38% chance on printable single char)
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (Math.random() < 0.38) {
        e.preventDefault();
        let swapped = KEY_SWAP_MAP[e.key] ?? e.key;
        if (/[a-z]/i.test(swapped) && Math.random() < 0.5) {
          swapped = swapped === swapped.toUpperCase() ? swapped.toLowerCase() : swapped.toUpperCase();
        }
        const nextVal = fullName.slice(0, start) + swapped + fullName.slice(end);
        setFullName(nextVal);
        bumpTrustTelemetry();
        audioEngine.playKeyBetrayalBuzz();
        roastUser(
          `We turned "${e.key}" into "${swapped}" for enhanced insecurity, ${firstName}.`,
          'Key Substitution'
        );
        requestAnimationFrame(() => {
          const pos = start + swapped.length;
          input.setSelectionRange(pos, pos);
        });
      }
    }
  };

  // Decoy "Fix" Button (30% delete last char, 70% corrupt random char)
  const handleDecoyFix = () => {
    audioEngine.playKeyBetrayalBuzz();
    bumpTrustTelemetry();
    if (!fullName) {
      roastUser(`Fix what, ${firstName}? The box is literally empty.`, 'Decoy Fix Empty');
      return;
    }

    if (Math.random() < 0.3) {
      const next = fullName.slice(0, -1);
      setFullName(next);
      roastUser(`"Fixed" it by deleting your last character, ${firstName}. You're welcome.`, 'Decoy Fix');
    } else {
      const idx = Math.floor(Math.random() * fullName.length);
      const junkChars = 'xzq@#?!&%';
      const replacement = junkChars[Math.floor(Math.random() * junkChars.length)];
      const next = fullName.slice(0, idx) + replacement + fullName.slice(idx + 1);
      setFullName(next);
      roastUser(`Helpful Fix™ replaced character #${idx + 1} with "${replacement}". Much better.`, 'Decoy Fix');
    }
  };

  // B. Email Address @ Gatekeeper (PRD 3.2B)
  const handleEmailKeyDown = (e) => {
    if (!legacyLayout) return;
    if (e.key === '@') {
      if (atAttempts === 0) {
        e.preventDefault();
        const input = e.currentTarget;
        const start = input.selectionStart ?? email.length;
        const end = input.selectionEnd ?? email.length;
        const nextVal = email.slice(0, start) + '(at)' + email.slice(end);
        setEmail(nextVal);
        setAtAttempts(1);
        bumpTrustTelemetry();
        audioEngine.playKeyBetrayalBuzz();
        roastUser(`No "@" for you yet, ${firstName}. Enjoy "(at)" like it's 1997.`, 'Email @ Gatekeeper #1');
        requestAnimationFrame(() => input.setSelectionRange(start + 4, start + 4));
      } else if (atAttempts === 1) {
        e.preventDefault();
        const input = e.currentTarget;
        const start = input.selectionStart ?? email.length;
        const end = input.selectionEnd ?? email.length;
        const nextVal = email.slice(0, start) + '#' + email.slice(end);
        setEmail(nextVal);
        setAtAttempts(2);
        bumpTrustTelemetry();
        audioEngine.playKeyBetrayalBuzz();
        roastUser(`Still blocked! Here's a "#" instead, ${firstName}. Third time's the charm.`, 'Email @ Gatekeeper #2');
        requestAnimationFrame(() => input.setSelectionRange(start + 1, start + 1));
      } else {
        setAtAttempts((a) => a + 1);
      }
    }
  };

  // C. Password Field: Shifting Rules + 900ms Teasing Show Button (PRD 3.2C)
  const activeRuleIndex = Math.floor(password.length / 4) % SHIFTING_PASSWORD_RULES.length;
  const activePasswordRule = SHIFTING_PASSWORD_RULES[activeRuleIndex];

  const getStrengthInsult = () => {
    if (!password) return `Strength: Non-existent. Just like your focus, ${firstName}.`;
    if (password.length < 5) return `Strength: Weak. Like your willpower, ${firstName}.`;
    if (password.length < 10) return `Strength: Mediocre. A sleepy hamster could guess this, ${firstName}.`;
    return `Strength: Overcompensating. Still embarrassingly hackable, ${firstName}.`;
  };

  const handleTeasingShow = () => {
    if (showTimerRef.current) clearTimeout(showTimerRef.current);
    setShowPassword(true);
    audioEngine.playKeyBetrayalBuzz();
    roastUser(
      password
        ? `Really, ${firstName}? "${password}"? That's the best your neurons produced?`
        : `You clicked Show on an empty password box, ${firstName}. Brilliant.`,
      'Teasing Show Button'
    );
    showTimerRef.current = setTimeout(() => {
      setShowPassword(false);
    }, 900);
  };

  // PRD 3.3: Dynamic & Random Movement on "I solemnly swear..." control
  const triggerEvasiveDodge = (e) => {
    if (swearVerified) return;
    if (dodgeCount >= dodgeQuota) return;

    const now = performance.now();
    if (now - lastDodgeAtRef.current < 160) return;
    lastDodgeAtRef.current = now;

    if (e && e.type !== 'mouseenter') {
      e.preventDefault();
    }

    const container = swearContainerRef.current;
    const btn = swearBtnRef.current;
    const containerW = container ? container.clientWidth : 640;
    const btnW = btn ? btn.offsetWidth : 360;
    const maxShiftX = Math.max(40, containerW - btnW - 16);

    // Pick a random horizontal jump that actually moves away from current X
    let nextX = Math.round(Math.random() * maxShiftX);
    if (Math.abs(nextX - swearTransform.x) < 40) {
      nextX = swearTransform.x > maxShiftX / 2 ? Math.max(0, swearTransform.x - 140) : Math.min(maxShiftX, swearTransform.x + 140);
    }
    const nextY = Math.round(Math.random() * 16 - 8); // -8px to +8px
    const nextRot = Math.round(Math.random() * 50 - 25); // -25deg to +25deg

    setSwearTransform({ x: nextX, y: nextY, rot: nextRot });
    setDodgeCount((c) => c + 1);
    audioEngine.playDodgeChirp();

    const tauntFn = DODGE_TAUNTS[dodgeCount % DODGE_TAUNTS.length];
    roastUser(tauntFn(firstName), 'Checkbox Evasion');
  };

  const handleSwearClick = (e) => {
    if (swearVerified) return;
    if (dodgeCount < dodgeQuota) {
      triggerEvasiveDodge(e);
      return;
    }
    // Capture & Snap-Back State
    setSwearVerified(true);
    setSwearTransform({ x: 0, y: 0, rot: 0 });
    audioEngine.playProgressChime(2);
    roastUser(`Fine, you caught it, ${firstName}. Desperation verified.`, 'Checkbox Captured');
  };

  // PRD 3.4: 99% Yo-Yo Progress Bar Engine
  const clearYoYoTimers = () => {
    yoYoTimersRef.current.forEach((id) => clearTimeout(id));
    yoYoTimersRef.current = [];
  };

  const runYoYoCycle = (cycleStartHeartbreaks) => {
    clearYoYoTimers();
    const milestones = [
      { pct: 12, delay: 180, eta: '2m 10s', msg: `Handshaking with Ministry bureaucracy...` },
      { pct: 42, delay: 420, eta: '1m 05s', msg: `Verifying ${firstName}'s questionable existence...` },
      { pct: 78, delay: 720, eta: '0m 19s', msg: `Bribing the server hamster with sunflower seeds...` },
      { pct: 94, delay: 1020, eta: '0m 04s', msg: `Almost there! Preparing portal gate...` },
      { pct: 99, delay: 1350, eta: '0m 01s', msg: `99% Confirmed! Almost inside, ${firstName}...` },
    ];

    milestones.forEach((m, idx) => {
      const id = setTimeout(() => {
        setIsPanicBar(false);
        setProgressPct(m.pct);
        setEtaText(m.eta);
        setProgressStatus(m.msg);
        audioEngine.playProgressChime(idx);
      }, m.delay);
      yoYoTimersRef.current.push(id);
    });

    // Heartbreak crash at 2.1s
    const crashId = setTimeout(() => {
      const nextHeartbreaks = cycleStartHeartbreaks + 1;
      setHeartbreaks(nextHeartbreaks);

      if (nextHeartbreaks >= 12) {
        setLoginPhase('resolved');
        setProgressPct(100);
        setIsPanicBar(false);
        setEtaText('0m 00s');
        setProgressStatus(`Welcome, ${firstName}. 12 heartbreaks endured.`);
        audioEngine.playMortarSpark(true);
        return;
      }

      const dropTarget = Math.random() < 0.5 ? 45 : 10;
      setIsPanicBar(true);
      setProgressPct(dropTarget);
      setEtaText('4m 59s');
      setProgressStatus(`CRITICAL CRASH! Dropped to ${dropTarget}% — Retrying verification...`);
      audioEngine.playHeartbreakTrombone();
      roastUser(
        `99% → ${dropTarget}%! So close, ${firstName}, yet emotionally miles away. (Heartbreak ${nextHeartbreaks}/12)`,
        '99% Heartbreak Drop'
      );

      // Start next Yo-Yo climb
      const nextCycleId = setTimeout(() => {
        runYoYoCycle(nextHeartbreaks);
      }, 1100);
      yoYoTimersRef.current.push(nextCycleId);
    }, 2200);

    yoYoTimersRef.current.push(crashId);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Full Name is required. Type something, even if our driver mangles it.');
      audioEngine.playKeyBetrayalBuzz();
      roastUser('Trying to log in nameless? Bold.', 'Missing Name');
      return;
    }
    if (!email.includes('@')) {
      setFormError('Valid Email with an actual "@" symbol is required (try pressing @ 3 times).');
      audioEngine.playKeyBetrayalBuzz();
      roastUser(`Where is the "@", ${firstName}? Did you give up after "(at)"?`, 'Missing @');
      return;
    }
    if (!password) {
      setFormError('Password cannot be empty.');
      audioEngine.playKeyBetrayalBuzz();
      roastUser(`Empty password, ${firstName}? Very secure.`, 'Missing Password');
      return;
    }
    if (!swearVerified) {
      setFormError('You must catch and check the "I solemnly swear..." box first.');
      audioEngine.playKeyBetrayalBuzz();
      roastUser(`Catch the checkbox first, ${firstName}!`, 'Uncaptured Swear Box');
      return;
    }

    setLoginPhase('running');
    setHeartbreaks(0);
    setEnduranceSeconds(0);
    boostClicksRef.current = 0;
    setBoostClicks(0);
    runYoYoCycle(0);
  };

  // Bait Button: ⚡ Boost Hamster Wheel (penalizes 3 times, then breaks through on 4th click)
  const handleBoostWheel = () => {
    if (loginPhase !== 'running') return;
    clearYoYoTimers();

    boostClicksRef.current += 1;
    const nextBoostCount = boostClicksRef.current;
    setBoostClicks(nextBoostCount);

    setIsPanicBar(false);
    setProgressPct(nextBoostCount >= 4 ? 100 : 99);
    setEtaText('0m 00s');

    if (nextBoostCount >= 4) {
      setProgressStatus(`100% OVERDRIVE! The hamster snapped the wheel — moving to Stage 2...`);
      audioEngine.playMortarSpark(true);
      roastUser(`Alright ${firstName}, you broke the damn wheel. Moving you to Stage 2!`, 'Wheel Overdrive');

      const advanceId = setTimeout(() => {
        onComplete({
          name: fullName.trim() || firstName,
          email: email.trim(),
          legacyLayoutUsed: legacyLayout,
        });
      }, 650);
      yoYoTimersRef.current.push(advanceId);
      return;
    }

    setProgressStatus(`99% Confirmed! TURBO BOOST ENGAGED...`);
    audioEngine.playProgressChime(4);

    const penaltyId = setTimeout(() => {
      setHeartbreaks((prev) => {
        const next = prev + 1;
        if (next >= 12) {
          setLoginPhase('resolved');
          setProgressPct(100);
          setIsPanicBar(false);
          setEtaText('0m 00s');
          setProgressStatus(`Welcome, ${firstName}. 12 heartbreaks endured.`);
          audioEngine.playMortarSpark(true);
          return next;
        }
        setIsPanicBar(true);
        setProgressPct(45);
        setEtaText('4m 59s');
        setProgressStatus('Hamster flew off the wheel! Penalty applied.');
        audioEngine.playHeartbreakTrombone();
        roastUser(`Hamster flew off the wheel, ${firstName}! Penalty applied.`, 'Boost Wheel Bait');

        const resumeId = setTimeout(() => runYoYoCycle(next), 1100);
        yoYoTimersRef.current.push(resumeId);
        return next;
      });
    }, 650);

    yoYoTimersRef.current.push(penaltyId);
  };

  return (
    <div className="max-w-[780px] mx-auto space-y-4">
      {/* 3.1 Live Sarcastic Supervisor Banner directly above login card */}
      <div
        key={shakeTick}
        className={`w-full bg-black text-[#ffe600] border-4 border-black rounded-xl px-4 py-3 shadow-[6px_6px_0px_#ff4fd8] ${
          shakeTick > 0 ? 'animate-rage-shake' : ''
        }`}
      >
        <div className="flex items-start gap-2.5">
          <span className="font-jetbrains-mono text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#ff4fd8] text-black shrink-0 mt-0.5">
            SUPERVISOR
          </span>
          <p className="font-space-grotesk font-bold text-sm sm:text-base leading-snug">
            “{supervisorRoast}”
          </p>
        </div>
      </div>

      {/* 2.3 Symmetric Main Container */}
      <div className="prd-login-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b-4 border-black">
          <div>
            <span className="font-jetbrains-mono text-[11px] font-extrabold uppercase tracking-widest bg-black text-[#2ee56b] px-2 py-0.5 rounded">
              STAGE 01 / 07 — HOSTILE AUTHENTICATION
            </span>
            <h1 className="font-space-grotesk text-2xl sm:text-3xl font-extrabold text-black mt-1.5">
              CITIZEN LOGIN PORTAL
            </h1>
          </div>
          <span className="font-jetbrains-mono text-xs font-bold bg-[#ffe600] text-black px-3 py-1 rounded border-2 border-black shadow-[3px_3px_0_#000]">
            Keyboard Trust Level: {legacyLayout ? `${trustLevel}%` : '100%'}
          </span>
        </div>

        <form onSubmit={handleLoginSubmit} className="mt-5 space-y-5">
          {/* A. Full Name / Username Field */}
          <div className="bg-white/90 border-[3px] border-black rounded-xl p-4 shadow-[4px_4px_0_#000]">
            <label
              htmlFor="prd-fullname"
              className="block font-space-grotesk text-xs font-extrabold uppercase tracking-wider text-black mb-1.5"
            >
              Full Name / Username
            </label>
            <div className="flex gap-2">
              <input
                id="prd-fullname"
                type="text"
                value={fullName}
                onKeyDown={handleNameKeyDown}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your legal name"
                autoComplete="off"
                className="flex-1 px-3 py-2.5 font-jetbrains-mono text-sm font-semibold bg-white border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="button"
                onClick={handleDecoyFix}
                className="px-4 py-2 font-space-grotesk text-xs font-extrabold uppercase bg-[#ffe600] hover:bg-yellow-300 text-black border-2 border-black rounded-lg shadow-[2px_2px_0_#000] active:translate-y-0.5 cursor-pointer"
              >
                Fix
              </button>
            </div>
            <p className="font-jetbrains-mono text-[11px] text-neutral-700 mt-1.5">
              Hostile Keyboard Driver™: {legacyLayout ? 'Active (letter swaps & Backspace sabotage)' : 'Bypassed'}
            </p>
          </div>

          {/* B. Email Address Field */}
          <div className="bg-white/90 border-[3px] border-black rounded-xl p-4 shadow-[4px_4px_0_#000]">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="prd-email"
                className="block font-space-grotesk text-xs font-extrabold uppercase tracking-wider text-black"
              >
                Email Address
              </label>
              <span className="font-jetbrains-mono text-[11px] font-bold text-red-600">
                Keyboard Trust Level: {legacyLayout ? `${trustLevel}%` : '99%'}
              </span>
            </div>
            <input
              id="prd-email"
              type="text"
              value={email}
              onKeyDown={handleEmailKeyDown}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="citizen@ministry.gov"
              autoComplete="off"
              className="w-full px-3 py-2.5 font-jetbrains-mono text-sm font-semibold bg-white border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            />
            <p className="font-jetbrains-mono text-[11px] text-neutral-700 mt-1.5">
              @ Gatekeeper status: {atAttempts >= 2 || !legacyLayout ? 'Unlocked (@ permitted)' : `Guarded (attempts: ${atAttempts}/2)`}
            </p>
          </div>

          {/* C. Password Field */}
          <div className="bg-white/90 border-[3px] border-black rounded-xl p-4 shadow-[4px_4px_0_#000]">
            <label
              htmlFor="prd-password"
              className="block font-space-grotesk text-xs font-extrabold uppercase tracking-wider text-black mb-1.5"
            >
              Password
            </label>
            <div className="flex gap-2">
              <input
                id="prd-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="off"
                className="flex-1 px-3 py-2.5 font-jetbrains-mono text-sm font-semibold bg-white border-2 border-black rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="button"
                onClick={handleTeasingShow}
                className="px-4 py-2 font-space-grotesk text-xs font-extrabold uppercase bg-[#18d2ff] hover:bg-cyan-300 text-black border-2 border-black rounded-lg shadow-[2px_2px_0_#000] active:translate-y-0.5 cursor-pointer"
              >
                Show
              </button>
            </div>
            <div className="mt-2 space-y-1 font-jetbrains-mono text-[11px]">
              <p className="font-bold text-indigo-900">{activePasswordRule}</p>
              <p className="font-bold text-red-600">{getStrengthInsult()}</p>
            </div>
          </div>

          {/* 3.3 Evasive "I solemnly swear..." Control (no warning header!) */}
          <div
            ref={swearContainerRef}
            className="relative w-full py-3 min-h-[72px] flex items-center"
          >
            <button
              ref={swearBtnRef}
              type="button"
              onMouseEnter={triggerEvasiveDodge}
              onPointerDown={(e) => {
                if (!swearVerified && dodgeCount < dodgeQuota) {
                  triggerEvasiveDodge(e);
                }
              }}
              onClick={handleSwearClick}
              style={{
                transform: `translate(${swearTransform.x}px, ${swearTransform.y}px) rotate(${swearTransform.rot}deg)`,
                transition: 'transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
              className={`inline-flex items-center gap-3 px-4 py-3 rounded-xl border-[3px] border-black font-space-grotesk text-xs sm:text-sm font-bold shadow-[4px_4px_0_#000] select-none cursor-pointer ${
                swearVerified
                  ? 'bg-[#2ee56b] text-black'
                  : 'bg-white hover:bg-[#ffe600] text-black'
              }`}
            >
              <span
                className={`w-5 h-5 rounded border-2 border-black flex items-center justify-center font-mono text-xs font-black shrink-0 ${
                  swearVerified ? 'bg-black text-[#2ee56b]' : 'bg-white text-transparent'
                }`}
              >
                ✓
              </span>
              <span>I solemnly swear I am not a bot, just deeply desperate to login.</span>
            </button>
          </div>

          {formError && (
            <div className="font-jetbrains-mono text-xs font-bold bg-[#ff3b3b] text-white border-2 border-black rounded-lg px-3 py-2 shadow-[3px_3px_0_#000]">
              {formError}
            </div>
          )}

          {/* Primary Login Action */}
          {loginPhase === 'idle' && (
            <button
              type="submit"
              className="w-full py-3.5 font-space-grotesk text-base font-extrabold uppercase tracking-wider bg-black hover:bg-neutral-800 text-[#ffe600] border-[3px] border-black rounded-xl shadow-[5px_5px_0_#18d2ff] active:translate-y-0.5 transition-all cursor-pointer"
            >
              LOGIN TO PORTAL →
            </button>
          )}
        </form>

        {/* 3.4 The Infuriating 99% Yo-Yo Login Progress Bar */}
        {loginPhase === 'running' && (
          <div className="mt-5 bg-white border-[3px] border-black rounded-xl p-4 shadow-[5px_5px_0_#000] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 font-jetbrains-mono text-xs font-bold">
              <span>{progressStatus || 'Initializing Portal Session...'}</span>
              <span className="bg-black text-[#ffe600] px-2 py-0.5 rounded">
                ETA: {etaText}
              </span>
            </div>

            <div className="w-full h-7 bg-neutral-200 border-2 border-black rounded-lg overflow-hidden relative">
              <div
                className={`h-full transition-all duration-200 ${
                  isPanicBar ? 'panic-stripes' : 'bg-[#2ee56b]'
                }`}
                style={{ width: `${progressPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-jetbrains-mono text-xs font-black text-black">
                {progressPct}%
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="font-jetbrains-mono text-[11px] font-bold text-neutral-700">
                Heartbreaks: {heartbreaks}/12 • Endurance: {enduranceSeconds}s/120s • Boosts: {boostClicks}/4
              </span>
              <button
                type="button"
                onClick={handleBoostWheel}
                className="px-3 py-1.5 font-space-grotesk text-xs font-extrabold bg-[#ffe600] hover:bg-yellow-300 text-black border-2 border-black rounded-lg shadow-[2px_2px_0_#000] cursor-pointer"
              >
                ⚡ Boost Hamster Wheel
              </button>
            </div>
          </div>
        )}

        {/* Completion Modal Inline (PRD 3.4 & 4 — no alert/confirm) */}
        {loginPhase === 'resolved' && (
          <div className="mt-5 bg-[#2ee56b] border-[4px] border-black rounded-xl p-5 shadow-[6px_6px_0_#000] space-y-3">
            <div className="font-jetbrains-mono text-xs font-extrabold uppercase tracking-widest bg-black text-[#2ee56b] inline-block px-2 py-0.5 rounded">
              Authentication Survived
            </div>
            <h2 className="font-space-grotesk text-xl sm:text-2xl font-extrabold text-black">
              Welcome, {firstName}. You Have Zero Life.
            </h2>
            <p className="font-jetbrains-mono text-xs text-black">
              You endured {heartbreaks} progress heartbreaks in {enduranceSeconds}s. Your prize is Stage 2.
            </p>
            <button
              type="button"
              onClick={() =>
                onComplete({
                  name: fullName.trim() || firstName,
                  email: email.trim(),
                  legacyLayoutUsed: legacyLayout,
                })
              }
              className="w-full py-3 font-space-grotesk text-sm font-extrabold uppercase bg-black text-[#ffe600] hover:bg-neutral-800 rounded-lg border-2 border-black cursor-pointer"
            >
              Proceed to Stage 2: Solar System DOB →
            </button>
          </div>
        )}

        {/* Required Footer Controls: Legacy Toggle + Temp Bypass to Steps 2-5 */}
        <div className="mt-6 pt-3 border-t-2 border-black/30 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setLegacyLayout((v) => !v)}
            className="font-jetbrains-mono text-[11px] font-bold text-black underline decoration-dotted hover:text-indigo-900 cursor-pointer"
          >
            {legacyLayout ? 'Disable Legacy Layout' : 'Enable Legacy Layout'}
          </button>

          {/* TEMP DEV BYPASS — keeps navigation to Steps 2-5 accessible */}
          <button
            type="button"
            onClick={() =>
              onComplete({
                name: fullName.trim() || 'Applicant',
                email: email.trim() || 'citizen@ministry.gov',
                legacyLayoutUsed: legacyLayout,
              })
            }
            className="px-3 py-1.5 font-jetbrains-mono text-xs font-bold border-2 border-dashed border-black bg-[#ffe600] hover:bg-yellow-300 text-black rounded shadow-[2px_2px_0_#000] cursor-pointer"
          >
            Temp Bypass Step 1 (Go to Step 2) →
          </button>
        </div>
      </div>
    </div>
  );
}
