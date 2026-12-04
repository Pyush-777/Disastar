import React from 'react';

const TIER_BADGE_STYLES = {
  1: 'bg-lime-300 text-black border-black',
  2: 'bg-amber-300 text-black border-black',
  3: 'bg-orange-400 text-black border-black',
  4: 'bg-red-500 text-white border-yellow-300',
  5: 'bg-fuchsia-600 text-yellow-200 border-yellow-300',
  6: 'bg-black text-red-400 border-red-500',
};

function HamsterLogoEmblem() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 drop-shadow-[2px_2px_0_#000]"
      aria-hidden="true"
    >
      {/* Left & Right Ears */}
      <circle cx="17" cy="18" r="10" fill="#F59E0B" stroke="#000" strokeWidth="3" />
      <circle cx="17" cy="18" r="5" fill="#F472B6" />
      <circle cx="47" cy="18" r="10" fill="#F59E0B" stroke="#000" strokeWidth="3" />
      <circle cx="47" cy="18" r="5" fill="#F472B6" />
      {/* Chubby Head */}
      <ellipse cx="32" cy="36" rx="23" ry="20" fill="#FBBF24" stroke="#000" strokeWidth="3" />
      {/* Chubby Cheeks */}
      <circle cx="18" cy="40" r="6" fill="#FDE68A" />
      <circle cx="46" cy="40" r="6" fill="#FDE68A" />
      {/* Judging Eyebrows & Eyes */}
      <line x1="18" y1="26" x2="27" y2="29" stroke="#000" strokeWidth="3" strokeLinecap="round" />
      <line x1="46" y1="26" x2="37" y2="29" stroke="#000" strokeWidth="3" strokeLinecap="round" />
      <circle cx="23" cy="33" r="3.2" fill="#000" />
      <circle cx="41" cy="33" r="3.2" fill="#000" />
      <circle cx="24" cy="32" r="1" fill="#FFF" />
      <circle cx="42" cy="32" r="1" fill="#FFF" />
      {/* Pink Nose & Whiskers */}
      <ellipse cx="32" cy="38" rx="3.2" ry="2.2" fill="#EC4899" stroke="#000" strokeWidth="1.5" />
      <path d="M27 43 Q32 40 37 43" stroke="#000" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <line x1="8" y1="36" x2="16" y2="38" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="42" x2="16" y2="41" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <line x1="56" y1="36" x2="48" y2="38" stroke="#000" strokeWidth="2" strokeLinecap="round" />
      <line x1="56" y1="42" x2="48" y2="41" stroke="#000" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function SupervisorBar({
  step,
  totalSteps = 5,
  errors,
  activeTier,
  currentInsult,
  muted,
  onToggleMute,
  canUseDoctorsNote,
  onDoctorsNoteBypass,
}) {
  const tierStyle = TIER_BADGE_STYLES[activeTier.level] || TIER_BADGE_STYLES[1];

  return (
    <header className="sticky top-0 z-30 bg-[#0d001a]/95 text-neutral-100 border-b-4 border-[#FF00E5] shadow-[0_4px_18px_rgba(0,0,0,0.5)] backdrop-blur">
      <div className="w-full px-4 sm:px-6 py-3 flex flex-col gap-2.5">
        {/* Top Row: Separate Top-Left Hamster Logo + Right Telemetry */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Separate Top-Left Corner Hamster Branding */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-yellow-300 via-lime-300 to-cyan-300 text-black px-3 py-1.5 rounded-xl border-2 border-black shadow-[4px_4px_0_#FF00E5]">
            <HamsterLogoEmblem />
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="font-black tracking-wider text-base text-black">
                  HAMSTER™
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black text-yellow-300">
                  v5.0
                </span>
              </div>
              <div className="text-[10px] font-comic-chaos font-bold text-indigo-950">
                Wheel-Powered Hostile UI • Est. Regret
              </div>
            </div>
          </div>

          {/* Right-side Telemetry & Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono font-bold tracking-wide uppercase px-2.5 py-1 rounded border border-emerald-400 bg-neutral-900 text-emerald-300">
              Step {step} of {totalSteps}
            </span>

            <span className="text-xs font-mono px-2.5 py-1 rounded border border-cyan-400 bg-neutral-900 text-cyan-300">
              Failures: <strong>{errors}</strong>
            </span>

            <span className={`text-xs font-bold px-2.5 py-1 rounded border-2 ${tierStyle}`}>
              Level {activeTier.level}: {activeTier.name}
            </span>

            <button
              type="button"
              onClick={onToggleMute}
              className="text-xs font-mono px-2.5 py-1 rounded border border-yellow-300 bg-neutral-900 hover:bg-neutral-800 text-yellow-300 transition-colors cursor-pointer"
            >
              SFX: {muted ? 'MUTE' : 'ON'}
            </button>
          </div>
        </div>

        {/* Live Hamster Commentary Banner */}
        <div className="max-w-4xl w-full mx-auto">
          <div
            key={currentInsult.tick}
            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-md border-2 border-emerald-400 bg-black/90 text-sm ${
              currentInsult.tick > 0 ? 'animate-micro-shake' : ''
            }`}
          >
            <div className="flex items-start gap-2 min-w-0">
              <span className="text-xs font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-fuchsia-500 text-white font-bold shrink-0 mt-0.5">
                Supervisor
              </span>
              <p className="leading-snug font-semibold text-yellow-300">
                “{currentInsult.text}”
                {currentInsult.id > 0 && (
                  <span className="ml-2 text-[11px] font-mono text-cyan-300/80">
                    #{currentInsult.id}
                  </span>
                )}
              </p>
            </div>

            {canUseDoctorsNote && (
              <button
                type="button"
                onClick={onDoctorsNoteBypass}
                className="text-[11px] underline text-pink-300 hover:text-white shrink-0 whitespace-nowrap cursor-pointer"
                title="Emergency Accessibility Bypass"
              >
                I have a doctor&apos;s note
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
