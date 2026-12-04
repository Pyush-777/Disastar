import React from 'react';

/**
 * 44x44px animated SVG hamster wheel with an angry/judgmental hamster mascot (PRD 2.2)
 */
function AnimatedHamsterWheelLogo() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      {/* Spinning Wheel Spokes & Rim */}
      <g className="animate-wheel-spin">
        <circle cx="32" cy="32" r="28" stroke="#000" strokeWidth="3.5" fill="#FFFBEB" />
        <circle cx="32" cy="32" r="23" stroke="#18d2ff" strokeWidth="2.2" strokeDasharray="5 4" />
        <line x1="32" y1="4" x2="32" y2="60" stroke="#000" strokeWidth="2" opacity="0.45" />
        <line x1="4" y1="32" x2="60" y2="32" stroke="#000" strokeWidth="2" opacity="0.45" />
        <line x1="12" y1="12" x2="52" y2="52" stroke="#000" strokeWidth="2" opacity="0.45" />
        <line x1="52" y1="12" x2="12" y2="52" stroke="#000" strokeWidth="2" opacity="0.45" />
      </g>
      {/* Angry / Judgmental Hamster Inside */}
      <circle cx="22" cy="24" r="6" fill="#F59E0B" stroke="#000" strokeWidth="2.2" />
      <circle cx="42" cy="24" r="6" fill="#F59E0B" stroke="#000" strokeWidth="2.2" />
      <ellipse cx="32" cy="36" rx="15" ry="13" fill="#FBBF24" stroke="#000" strokeWidth="2.5" />
      <circle cx="23" cy="39" r="3.8" fill="#FDE68A" />
      <circle cx="41" cy="39" r="3.8" fill="#FDE68A" />
      {/* Angry V-eyebrows */}
      <line x1="22" y1="29" x2="29" y2="32" stroke="#000" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="42" y1="29" x2="35" y2="32" stroke="#000" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="26" cy="34" r="2.4" fill="#000" />
      <circle cx="38" cy="34" r="2.4" fill="#000" />
      <ellipse cx="32" cy="38" rx="2.4" ry="1.8" fill="#EC4899" stroke="#000" strokeWidth="1.2" />
      <path d="M28 43 Q32 40 36 43" stroke="#000" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Unified dashboard header rendered identically across all pages (Steps 1-5):
 * Broad centered plaque with bright bold HAMSTER title and symmetrically elongated full form.
 */
export default function SupervisorBar({
  muted,
  onToggleMute,
}) {
  return (
    <header className="sticky top-0 z-30 w-full bg-[#000000] border-b-4 border-[#ffe600] py-3 px-4 shadow-[0_6px_20px_rgba(0,0,0,0.65)]">
      <div className="max-w-6xl mx-auto relative flex items-center justify-center">
        <div
          className="w-full max-w-[820px] bg-neutral-950 px-5 sm:px-8 py-2.5 rounded-xl flex flex-col items-center text-center gap-1"
          style={{
            border: '3px solid #ffe600',
            boxShadow: '5px 5px 0px #18d2ff',
          }}
        >
          <div className="flex items-center justify-center gap-3.5">
            <AnimatedHamsterWheelLogo />
            <span
              className="font-space-grotesk font-black uppercase text-2xl sm:text-4xl tracking-[0.24em] text-[#ffe600]"
              style={{ textShadow: '2px 2px 0px #ff4fd8, 0 0 12px rgba(255,230,0,0.5)' }}
            >
              HAMSTER
            </span>
          </div>
          <div className="w-full font-jetbrains-mono font-extrabold uppercase text-[11px] sm:text-[13px] tracking-[0.14em] sm:tracking-[0.18em] text-[#18d2ff] leading-snug">
            HINDUSTAN ADMINISTRATION MINISTRY FOR SYSTEMATIC TORTURE &amp; EMOTIONAL REGRET
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="hidden md:inline-block absolute right-0 top-1/2 -translate-y-1/2 text-xs font-jetbrains-mono font-bold px-3 py-1.5 rounded border-2 border-[#ffe600] bg-black hover:bg-neutral-900 text-[#ffe600] transition-colors cursor-pointer"
        >
          SFX: {muted ? 'MUTE' : 'ON'}
        </button>
      </div>
    </header>
  );
}
