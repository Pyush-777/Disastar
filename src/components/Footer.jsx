import React, { useState } from 'react';

const FOOTER_ROASTS = {
  help: 'Help? The hamster chewed through the support ticket cable. You are on your own.',
  privacy: 'Privacy Policy: We already recorded every embarrassing backspace you made.',
  terms: 'Terms of Suffering: By breathing near this tab, you forfeit all UI expectations.',
  skip: 'Nice try. The "Skip Everything" button is purely decorative and deeply judgemental.',
};

export default function Footer({ errors, activeTier, triggerInsult }) {
  const [footerNote, setFooterNote] = useState(
    '© 2026 HAMSTER Verification Corp. — Zero User Satisfaction Guaranteed.'
  );

  const handleLinkClick = (key) => {
    const msg = FOOTER_ROASTS[key];
    setFooterNote(msg);
    triggerInsult(`Clicked footer trap: ${key}`, { countError: false });
  };

  return (
    <footer className="relative z-20 mt-auto bg-[#0d001a]/95 text-neutral-200 border-t-4 border-yellow-300 shadow-[0_-4px_18px_rgba(0,0,0,0.45)]">
      <div className="max-w-4xl mx-auto px-4 py-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2 text-yellow-300 font-bold">
            <span>🐹</span>
            <span>{footerNote}</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-cyan-300">
            <span>WCAG Compliance: 0%</span>
            <span className="text-fuchsia-400">|</span>
            <span>
              Failures: <strong className="text-white">{errors}</strong> (Tier {activeTier.level})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-fuchsia-500/30 text-[11px] font-mono">
          <span className="text-emerald-300/90">
            Pro tip: Screaming at your monitor does not improve accuracy.
          </span>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleLinkClick('help')}
              className="underline decoration-dotted text-pink-300 hover:text-yellow-300 transition-colors"
            >
              Need Help?
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('privacy')}
              className="underline decoration-dotted text-cyan-300 hover:text-yellow-300 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('terms')}
              className="underline decoration-dotted text-lime-300 hover:text-yellow-300 transition-colors"
            >
              Terms of Suffering
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('skip')}
              className="px-2 py-0.5 rounded border border-red-500/70 bg-red-950/60 text-red-300 hover:bg-red-900/70 transition-colors"
            >
              Skip All Steps
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
