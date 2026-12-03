import React, { useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

const LEGACY_MAP = {
  k: 'g',
  a: 'e',
  m: 'n',
  s: 'c',
  r: 'l',
  K: 'G',
  A: 'E',
  M: 'N',
  S: 'C',
  R: 'L',
};

const BONUS_GARBAGE = ['x', 'z', 'q', 'w', 'j', '?', '!'];

export default function Step1IdentityCaptcha({ onComplete, triggerInsult }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [legacyLayout, setLegacyLayout] = useState(true);
  const [lastBetrayal, setLastBetrayal] = useState('None yet — start typing to suffer.');
  const [inputWiggle, setInputWiggle] = useState(false);

  const [mathPhase, setMathPhase] = useState(1); // 1: 7x8+4, 2: 144/12+sqrt(81), 3: 2+2
  const [mathInput, setMathInput] = useState('');
  const [mathSolved, setMathSolved] = useState(false);

  const [selectedCells, setSelectedCells] = useState([]);
  const [gridFailures, setGridFailures] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const triggerInputWiggle = () => {
    setInputWiggle(true);
    setTimeout(() => setInputWiggle(false), 260);
  };

  /**
   * Hostile keyboard handler:
   * - Translates letters using LEGACY_MAP (k->g, a->e, m->n, s->c, r->l)
   * - Randomly flips case (~25%)
   * - Backspace Betrayal (~50% chance to append a random garbage letter instead of deleting!)
   */
  const handleHostileTextChange = (raw, currentVal, setter, fieldLabel) => {
    if (!legacyLayout) {
      setter(raw);
      return;
    }

    // Backspace betrayal: user tried to delete a character
    if (raw.length < currentVal.length) {
      if (Math.random() < 0.5) {
        const junk = BONUS_GARBAGE[Math.floor(Math.random() * BONUS_GARBAGE.length)];
        const betrayed = currentVal + junk;
        setter(betrayed);
        setLastBetrayal(`${fieldLabel}: Backspace betrayed! Appended '${junk}' instead of deleting.`);
        triggerInputWiggle();
        audioEngine.playHamsterSqueak();
        return;
      }
      setter(raw);
      setLastBetrayal(`${fieldLabel}: Deleted 1 char (we let you keep that one).`);
      return;
    }

    // Forward typing betrayal
    if (raw.length > currentVal.length) {
      const added = raw.slice(currentVal.length);
      let betrayalNote = '';
      const mapped = added
        .split('')
        .map((ch) => {
          let out = LEGACY_MAP[ch] ?? ch;
          if (out !== ch) {
            betrayalNote = `'${ch}' → '${out}'`;
          } else if (/[a-z]/i.test(out) && Math.random() < 0.25) {
            out = out === out.toUpperCase() ? out.toLowerCase() : out.toUpperCase();
            betrayalNote = `Case-flipped '${ch}' → '${out}'`;
          }
          return out;
        })
        .join('');

      let finalVal = currentVal + mapped;

      // Occasional extra duplicate/swap annoyance (~15% chance)
      if (finalVal.length >= 2 && Math.random() < 0.15) {
        const swapJunk = BONUS_GARBAGE[Math.floor(Math.random() * 4)];
        finalVal += swapJunk;
        betrayalNote = `${betrayalNote || 'Key'} + bonus '${swapJunk}'`;
      }

      if (betrayalNote) {
        setLastBetrayal(`${fieldLabel}: ${betrayalNote}`);
        triggerInputWiggle();
      }
      setter(finalVal);
      return;
    }

    setter(raw);
  };

  const getPromptText = () => {
    if (mathPhase === 1) return 'Calculate: 7 × 8 + 4';
    if (mathPhase === 2) return 'What is 144 ÷ 12 + √81?';
    return 'We changed the question because we felt sorry for you. What is 2 + 2?';
  };

  const handleMathSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setStatusMessage('Please enter your Full Name before attempting arithmetic.');
      triggerInsult('Missing applicant name');
      return;
    }

    const numeric = Number(mathInput.trim());

    if (mathPhase === 1) {
      triggerInsult('Step 1 CAPTCHA Attempt 1', { forcedLineId: 11 });
      setStatusMessage(
        numeric === 60
          ? '60? Bold. Incorrect under Legacy Verification Standards. Question mutated.'
          : 'Incorrect. Also, we mutated the question out of spite.'
      );
      setMathPhase(2);
      setMathInput('');
      return;
    }

    if (mathPhase === 2) {
      if (numeric === 21) {
        setMathSolved(true);
        setStatusMessage('Mathematics accepted. Now locate the invisible hamster.');
      } else {
        triggerInsult('Step 1 CAPTCHA Attempt 2 -> Pity Mode', {
          forcedLineId: Math.random() < 0.5 ? 101 : 102,
        });
        setStatusMessage('Incorrect. Entering Pity Mode.');
        setMathPhase(3);
        setMathInput('');
      }
      return;
    }

    if (numeric === 4) {
      setMathSolved(true);
      setStatusMessage('Congratulations on 2 + 2. One final security check remains.');
    } else {
      triggerInsult('Step 1 Pity Mode failure');
      setStatusMessage('That is somehow not 4. Try counting your fingers.');
      setMathInput('');
    }
  };

  const toggleCell = (idx) => {
    setSelectedCells((prev) =>
      prev.includes(idx) ? prev.filter((c) => c !== idx) : [...prev, idx]
    );
  };

  const handleGridVerify = () => {
    if (selectedCells.length === 0) {
      triggerInsult('Empty invisible hamster selection');
      setStatusMessage('You selected zero squares. Even invisible hamsters occupy space.');
      setGridFailures((f) => f + 1);
      return;
    }

    if (gridFailures < 2) {
      triggerInsult('Invisible hamster miss');
      setGridFailures((f) => f + 1);
      setSelectedCells([]);
      setStatusMessage(
        gridFailures === 0
          ? 'No invisible hamster detected in those squares. Look harder.'
          : 'Still wrong. The hamster is moving faster than your cursor.'
      );
      return;
    }

    onComplete({
      name: fullName.trim(),
      email: email.trim(),
      legacyLayoutUsed: legacyLayout,
    });
  };

  return (
    <div className="relative max-w-2xl mx-auto rainbow-card-bg border-4 border-fuchsia-600 rounded-2xl rainbow-border-glow p-5 sm:p-7">
      {/* Visible Step 1 Floating Sarcasm Phrases (never block clicks) */}
      <div className="pointer-events-none flex flex-wrap items-center justify-between gap-2 py-1.5 mb-3 select-none">
        <span className="px-2.5 py-1 rounded-full bg-yellow-300 border-2 border-black font-comic-chaos text-[11px] font-black text-red-700 shadow-[2px_2px_0_#000] animate-float-phrase">
          ⌨️ BACKSPACE IS A LIE
        </span>
        <span
          className="px-2.5 py-1 rounded-full bg-cyan-300 border-2 border-black font-mono text-[11px] font-black text-black shadow-[2px_2px_0_#000] animate-float-phrase"
          style={{ animationDelay: '-1.4s' }}
        >
          🤖 TRY NOT TO CRY WHILE TYPING
        </span>
        <span
          className="px-2.5 py-1 rounded-full bg-lime-300 border-2 border-black font-comic-chaos text-[11px] font-black text-indigo-900 shadow-[2px_2px_0_#000] animate-float-phrase"
          style={{ animationDelay: '-2.8s' }}
        >
          🐹 WE ALREADY JUDGED YOUR SPELLING
        </span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b-4 border-dashed border-black">
        <div>
          <span className="inline-block px-2 py-0.5 rounded bg-black text-lime-300 text-[11px] font-mono font-bold tracking-widest">
            STAGE 01 / 05
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-indigo-800 mt-1 drop-shadow-[1px_1px_0_#fff]">
            APPLICANT IDENTITY &amp; HOSTILE KEYBOARD TEST
          </h1>
        </div>
        <span className="px-3 py-1 rounded-full bg-fuchsia-600 border-2 border-black text-yellow-200 font-comic-chaos text-xs font-bold animate-badge-wiggle shadow-[2px_2px_0_#000]">
          100% Unreliable Keystrokes!
        </span>
      </div>

      <div className="mt-4 p-3 rounded-xl bg-white/95 border-2 border-black text-xs sm:text-sm text-neutral-900 leading-relaxed shadow-[3px_3px_0_#000]">
        Please enter your <strong>Legal Full Name</strong> and <strong>Email Address</strong> below. To enhance
        security, our Hamster Keyboard Driver automatically scrambles select letters (e.g.,{' '}
        <code className="px-1 py-0.5 rounded bg-amber-200 border border-amber-500 font-mono">k → g</code>,{' '}
        <code className="px-1 py-0.5 rounded bg-amber-200 border border-amber-500 font-mono">a → e</code>), randomly
        flips capitalization, and <strong>Backspace</strong> occasionally appends random bonus garbage letters.
      </div>

      {/* Hostile Name + Email Dual Boxes */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          className={`p-4 rounded-xl bg-violet-200/95 border-4 border-indigo-700 shadow-[4px_4px_0_#000] transition-transform ${
            inputWiggle ? 'animate-micro-shake' : ''
          }`}
        >
          <label
            htmlFor="applicant-name"
            className="block text-xs font-black uppercase tracking-wide text-black mb-2"
          >
            FULL NAME (TRY TYPING YOUR NAME):
          </label>
          <input
            id="applicant-name"
            type="text"
            value={fullName}
            onChange={(e) =>
              handleHostileTextChange(e.target.value, fullName, setFullName, 'Name')
            }
            placeholder="Type here and watch your identity mutate"
            autoComplete="off"
            className="w-full px-3 py-2.5 text-sm font-bold bg-white border-2 border-black rounded-lg focus:outline-none focus:ring-4 focus:ring-fuchsia-500"
          />
          <p className="text-[11px] font-mono font-bold text-indigo-950 mt-2 break-words">
            Last Key Betrayed: <span className="text-red-700">{lastBetrayal}</span>
          </p>
        </div>

        <div className="p-4 rounded-xl bg-emerald-200/95 border-4 border-red-500 shadow-[4px_4px_0_#000]">
          <label
            htmlFor="applicant-email"
            className="block text-xs font-comic-chaos font-bold uppercase tracking-wide text-black mb-2"
          >
            EMAIL ADDRESS (GOOD LUCK WITH &apos;@&apos;):
          </label>
          <input
            id="applicant-email"
            type="text"
            value={email}
            onChange={(e) =>
              handleHostileTextChange(e.target.value, email, setEmail, 'Email')
            }
            placeholder="hamster@disappointment.org"
            autoComplete="off"
            className="w-full px-3 py-2.5 text-sm font-bold bg-white border-2 border-black rounded-lg focus:outline-none focus:ring-4 focus:ring-yellow-400"
          />
          <p className="text-[11px] font-mono text-emerald-950 mt-2">
            {legacyLayout
              ? 'Keyboard Trust Level: 0% (Hostile Driver Active)'
              : 'Legacy driver disabled. Briefly functional.'}
          </p>
        </div>
      </div>

      {/* Arithmetic / Invisible Hamster Challenge */}
      <div className="mt-4">
        {!mathSolved ? (
          <form
            onSubmit={handleMathSubmit}
            className="p-4 rounded-xl bg-yellow-100/95 border-4 border-black space-y-3 shadow-[4px_4px_0_#000]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-black uppercase tracking-wider text-fuchsia-700">
                Arithmetic Torture Challenge
              </span>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-black text-yellow-300">
                Attempt #{mathPhase}
              </span>
            </div>

            <p className="text-base font-extrabold text-black">{getPromptText()}</p>

            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={mathInput}
                onChange={(e) => setMathInput(e.target.value)}
                placeholder="Enter numeric result"
                className="flex-1 px-3 py-2 text-sm font-bold bg-white border-2 border-black rounded-md focus:outline-none focus:ring-2 focus:ring-fuchsia-600"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-black bg-black text-lime-300 rounded-md hover:bg-neutral-800 border-2 border-black transition-colors"
              >
                Verify
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-cyan-100/95 border-4 border-black space-y-3 shadow-[4px_4px_0_#000]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-black uppercase tracking-wider text-indigo-800">
                Visual Security Grid
              </span>
              <span className="text-[11px] font-mono font-bold text-black">
                {gridFailures >= 2 ? 'Sensitivity: Relaxed' : 'Precision Required'}
              </span>
            </div>

            <p className="text-sm font-extrabold text-black">
              Select all squares containing an invisible hamster
            </p>

            <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto py-2">
              {Array.from({ length: 9 }).map((_, idx) => {
                const isSelected = selectedCells.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleCell(idx)}
                    aria-label={`Grid square ${idx + 1}`}
                    className={`h-16 bg-white rounded border-2 transition-all ${
                      isSelected
                        ? 'border-fuchsia-600 ring-4 ring-yellow-300 bg-yellow-100'
                        : 'border-black hover:bg-lime-100'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleGridVerify}
              className="w-full py-2 text-sm font-black bg-black text-yellow-300 rounded-md hover:bg-neutral-800 transition-colors"
            >
              Confirm Visual Scan &amp; Continue →
            </button>
          </div>
        )}
      </div>

      {/* TEMP DEV BYPASS — remove after completion */}
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={() =>
            onComplete({
              name: fullName.trim() || 'Temp Dev Applicant',
              email: email.trim(),
              legacyLayoutUsed: legacyLayout,
            })
          }
          className="px-3 py-1.5 text-xs font-mono font-bold border-2 border-dashed border-black bg-yellow-300 hover:bg-yellow-200 text-black rounded shadow-[2px_2px_0_#000] transition-colors"
        >
          Temp Bypass Step 1 (Skip Math &amp; Squares) →
        </button>
      </div>

      {statusMessage && (
        <p className="mt-3 text-xs font-mono font-bold text-white bg-red-600 border-2 border-black rounded px-3 py-2 shadow-[3px_3px_0_#000]">
          {statusMessage}
        </p>
      )}

      {/* Hidden-in-plain-sight Legacy Layout Toggle */}
      <div className="mt-5 pt-3 border-t-2 border-black/30 flex items-center justify-between text-[11px] font-bold text-black">
        <span>HAMSTER Identity Gateway</span>
        <button
          type="button"
          onClick={() => setLegacyLayout((v) => !v)}
          className="hover:text-fuchsia-800 underline decoration-dotted"
        >
          {legacyLayout ? 'Disable Legacy Layout' : 'Enable Legacy Layout'}
        </button>
      </div>
    </div>
  );
}
