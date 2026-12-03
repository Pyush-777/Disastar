import React, { useState } from 'react';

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

export default function Step1IdentityCaptcha({ onComplete, triggerInsult }) {
  const [fullName, setFullName] = useState('');
  const [legacyLayout, setLegacyLayout] = useState(true);
  const [mathPhase, setMathPhase] = useState(1); // 1: 7x8+4, 2: 144/12+sqrt(81), 3: 2+2
  const [mathInput, setMathInput] = useState('');
  const [mathSolved, setMathSolved] = useState(false);

  const [selectedCells, setSelectedCells] = useState([]);
  const [gridFailures, setGridFailures] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  const handleNameChange = (e) => {
    const raw = e.target.value;
    if (!legacyLayout) {
      setFullName(raw);
      return;
    }
    // Only remap newly added characters when typing forward to feel authentically hostile
    if (raw.length > fullName.length) {
      const added = raw.slice(fullName.length);
      const mapped = added
        .split('')
        .map((ch) => LEGACY_MAP[ch] ?? ch)
        .join('');
      setFullName(fullName + mapped);
    } else {
      setFullName(raw);
    }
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
      // PRD: Attempt 1 rejects regardless of typing 60 with Line #11 and mutates question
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
        // Transition to Pity Mode (Lines 101-102)
        triggerInsult('Step 1 CAPTCHA Attempt 2 -> Pity Mode', {
          forcedLineId: Math.random() < 0.5 ? 101 : 102,
        });
        setStatusMessage('Incorrect. Entering Pity Mode.');
        setMathPhase(3);
        setMathInput('');
      }
      return;
    }

    // mathPhase === 3 (Pity Mode)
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

    // After 2 failures, clicking any square works
    onComplete({
      name: fullName.trim(),
      legacyLayoutUsed: legacyLayout,
    });
  };

  return (
    <div className="max-w-lg mx-auto bg-white border border-neutral-200 rounded-xl shadow-sm p-6 sm:p-8">
      <div className="mb-6">
        <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-400">
          Stage 01 — Applicant Onboarding
        </span>
        <h1 className="text-xl font-semibold text-neutral-900 mt-1">
          Identity &amp; Human Verification
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Please enter your legal name and complete our standard anti-bot challenge.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor="applicant-name"
            className="block text-xs font-medium uppercase tracking-wide text-neutral-600 mb-1.5"
          >
            Full Legal Name
          </label>
          <input
            id="applicant-name"
            type="text"
            value={fullName}
            onChange={handleNameChange}
            placeholder="e.g., Mark Kars"
            autoComplete="off"
            className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:border-neutral-900"
          />
          {legacyLayout && (
            <p className="text-[11px] text-neutral-400 mt-1">
              Input encoded via Standard Citizen Keymap v1.4
            </p>
          )}
        </div>

        {!mathSolved ? (
          <form onSubmit={handleMathSubmit} className="p-4 rounded-lg bg-[#F5F6F2] border border-neutral-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                Arithmetic Challenge
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                Attempt #{mathPhase}
              </span>
            </div>

            <p className="text-sm font-medium text-neutral-900">{getPromptText()}</p>

            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={mathInput}
                onChange={(e) => setMathInput(e.target.value)}
                placeholder="Enter numeric result"
                className="flex-1 px-3 py-2 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 transition-colors"
              >
                Verify
              </button>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-lg bg-[#F5F6F2] border border-neutral-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-500">
                Visual Security Grid
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                {gridFailures >= 2 ? 'Sensitivity: Relaxed' : 'Precision Required'}
              </span>
            </div>

            <p className="text-sm font-medium text-neutral-900">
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
                    className={`h-16 bg-white rounded border transition-all ${
                      isSelected
                        ? 'border-neutral-900 ring-2 ring-neutral-900/20 bg-amber-50/40'
                        : 'border-neutral-300 hover:border-neutral-400'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleGridVerify}
              className="w-full py-2 text-sm font-medium bg-neutral-900 text-white rounded-md hover:bg-neutral-800 transition-colors"
            >
              Confirm Visual Scan &amp; Continue →
            </button>
          </div>
        )}

        {/* TEMP DEV BYPASS — remove after completion */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() =>
              onComplete({
                name: fullName.trim() || 'Temp Dev Applicant',
                legacyLayoutUsed: legacyLayout,
              })
            }
            className="px-3 py-1.5 text-xs font-mono border border-dashed border-amber-400 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded transition-colors"
          >
            Temp Bypass Step 1 (Skip Math &amp; Squares) →
          </button>
        </div>

        {statusMessage && (
          <p className="text-xs font-mono text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {statusMessage}
          </p>
        )}
      </div>

      {/* Hidden-in-plain-sight Legacy Layout Toggle */}
      <div className="mt-8 pt-3 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400">
        <span>HAMSTER Identity Gateway</span>
        <button
          type="button"
          onClick={() => setLegacyLayout((v) => !v)}
          className="hover:text-neutral-600 underline decoration-dotted"
        >
          {legacyLayout ? 'Disable Legacy Layout' : 'Enable Legacy Layout'}
        </button>
      </div>
    </div>
  );
}
