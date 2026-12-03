import React from 'react';

const TIER_BADGE_STYLES = {
  1: 'bg-lime-300 text-black border-black',
  2: 'bg-amber-300 text-black border-black',
  3: 'bg-orange-400 text-black border-black',
  4: 'bg-red-500 text-white border-yellow-300',
  5: 'bg-fuchsia-600 text-yellow-200 border-yellow-300',
  6: 'bg-black text-red-400 border-red-500',
};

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
    <header className="sticky top-0 z-40 w-full bg-[#0d001a]/95 text-neutral-100 border-b-4 border-[#FF00E5] shadow-[0_6px_22px_rgba(0,0,0,0.65)] backdrop-blur-md">
      <div className="max-w-4xl mx-auto px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-extrabold tracking-tight text-sm text-yellow-300">
              <span className="text-lg" aria-hidden="true">🐹</span>
              <span>HAMSTER</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-cyan-400 text-cyan-300 bg-neutral-900">
                v5.0-CHAOS
              </span>
            </span>

            <div className="h-4 w-px bg-fuchsia-500/60 hidden sm:block" />

            <span className="text-xs font-mono font-bold tracking-wide uppercase px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400 text-emerald-300">
              Step {step} / {totalSteps}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono px-2 py-0.5 rounded border border-cyan-400 bg-neutral-900 text-cyan-300">
              Failures: <strong>{errors}</strong>
            </span>

            <span className={`text-xs font-bold px-2 py-0.5 rounded border-2 ${tierStyle}`}>
              Lvl {activeTier.level}: {activeTier.name}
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

        {/* Instant High-Contrast Hamster Sarcasm Banner */}
        <div
          key={currentInsult.tick}
          className={`mt-2 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border-2 border-yellow-300 bg-black shadow-[0_0_16px_rgba(255,238,0,0.22)] ${
            currentInsult.tick > 0 ? 'animate-micro-shake' : ''
          }`}
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="text-[11px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-fuchsia-600 border border-yellow-300 text-yellow-200 font-black shrink-0">
              🐹 HAMSTER SAYS
            </span>
            <p className="leading-snug text-sm sm:text-base font-extrabold text-yellow-200">
              “{currentInsult.text}”
              {currentInsult.id > 0 && (
                <span className="ml-2 text-[11px] font-mono text-cyan-300/90">
                  #{currentInsult.id}
                </span>
              )}
            </p>
          </div>

          {canUseDoctorsNote && (
            <button
              type="button"
              onClick={onDoctorsNoteBypass}
              className="text-[11px] underline text-pink-300 hover:text-white shrink-0 whitespace-nowrap"
              title="Emergency Accessibility Bypass"
            >
              I have a doctor&apos;s note
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
