import React from 'react';

const TIER_BADGE_STYLES = {
  1: 'bg-zinc-100 text-zinc-700 border-zinc-300',
  2: 'bg-amber-50 text-amber-800 border-amber-300',
  3: 'bg-orange-50 text-orange-800 border-orange-300',
  4: 'bg-red-50 text-red-700 border-red-300',
  5: 'bg-red-600 text-white border-red-700',
  6: 'bg-neutral-950 text-red-400 border-red-500',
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
  isDarkTheme = false,
}) {
  const tierStyle = TIER_BADGE_STYLES[activeTier.level] || TIER_BADGE_STYLES[1];

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-colors duration-300 ${
        isDarkTheme
          ? 'bg-[#181818]/95 border-neutral-800 text-neutral-100'
          : 'bg-white/95 border-neutral-200 text-neutral-900'
      } backdrop-blur`}
    >
      <div className="max-w-4xl mx-auto px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold tracking-tight text-sm">
              <span className="text-lg" aria-hidden="true">🐹</span>
              <span>HAMSTER</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                  isDarkTheme
                    ? 'border-neutral-700 text-neutral-400'
                    : 'border-neutral-200 text-neutral-500'
                }`}
              >
                v5.0
              </span>
            </span>

            <div className="h-4 w-px bg-neutral-300 dark:bg-neutral-700" />

            <span className="text-xs font-medium tracking-wide uppercase opacity-80">
              Step {step} of {totalSteps}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-mono px-2 py-0.5 rounded border ${
                isDarkTheme
                  ? 'bg-neutral-900 border-neutral-700 text-neutral-300'
                  : 'bg-neutral-100 border-neutral-200 text-neutral-700'
              }`}
            >
              Failures: <strong>{errors}</strong>
            </span>

            <span className={`text-xs font-medium px-2 py-0.5 rounded border ${tierStyle}`}>
              Level {activeTier.level}: {activeTier.name}
            </span>

            <button
              type="button"
              onClick={onToggleMute}
              className={`text-xs font-mono px-2.5 py-1 rounded border transition-colors ${
                isDarkTheme
                  ? 'border-neutral-700 hover:bg-neutral-800 text-neutral-200'
                  : 'border-neutral-300 hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              SFX: {muted ? 'MUTE' : 'ON'}
            </button>
          </div>
        </div>

        {/* Live Hamster Commentary Banner */}
        <div
          key={currentInsult.tick}
          className={`mt-2.5 flex items-center justify-between gap-3 px-3 py-2 rounded-md border text-sm ${
            currentInsult.tick > 0 ? 'animate-micro-shake' : ''
          } ${
            isDarkTheme
              ? 'bg-neutral-900/90 border-neutral-800 text-neutral-200'
              : 'bg-[#F5F6F2] border-neutral-200 text-neutral-800'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            <span className="text-xs font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 shrink-0 mt-0.5">
              Supervisor
            </span>
            <p className="leading-snug font-medium">
              “{currentInsult.text}”
              {currentInsult.id > 0 && (
                <span className="ml-2 text-[11px] font-mono opacity-45">
                  #{currentInsult.id}
                </span>
              )}
            </p>
          </div>

          {canUseDoctorsNote && (
            <button
              type="button"
              onClick={onDoctorsNoteBypass}
              className="text-[11px] underline opacity-60 hover:opacity-100 shrink-0 whitespace-nowrap"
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
