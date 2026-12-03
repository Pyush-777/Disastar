import React, { useEffect, useState } from 'react';
import SupervisorBar from './components/SupervisorBar';
import Footer from './components/Footer';
import Step1IdentityCaptcha from './components/steps/Step1IdentityCaptcha';
import Step2OrbitalDob from './components/steps/Step2OrbitalDob';
import Step3RotaryPhone from './components/steps/Step3RotaryPhone';
import Step4BallisticOtp from './components/steps/Step4BallisticOtp';
import Step5ElasticRating from './components/steps/Step5ElasticRating';
import { useHamsterSupervisor } from './hooks/useHamsterSupervisor';

const STEP_PILLS = [
  { num: 1, label: 'STEP 1: SCRAMBLED ID', border: 'border-yellow-300 text-yellow-300', activeBg: 'bg-yellow-300 text-black shadow-[0_0_16px_#FF00E5]' },
  { num: 2, label: 'STEP 2: SOLAR DOB', border: 'border-cyan-400 text-cyan-300', activeBg: 'bg-cyan-300 text-black shadow-[0_0_16px_#00E5FF]' },
  { num: 3, label: 'STEP 3: ROTARY DIALER', border: 'border-emerald-400 text-emerald-300', activeBg: 'bg-emerald-300 text-black shadow-[0_0_16px_#00FF55]' },
  { num: 4, label: 'STEP 4: BALLISTIC OTP', border: 'border-fuchsia-400 text-fuchsia-300', activeBg: 'bg-fuchsia-400 text-black shadow-[0_0_16px_#FF00E5]' },
  { num: 5, label: 'STEP 5: ELASTIC RATING', border: 'border-amber-300 text-amber-300', activeBg: 'bg-amber-300 text-black shadow-[0_0_16px_#FFEE00]' },
];

const STEP_ENTRY_SARCASM = {
  2: 'Oh, you survived Step 1? Now drag an entire planet around the Sun just to tell us your birthday.',
  3: 'Modern phones were too convenient. Enjoy 1958 rotary finger torture.',
  4: 'Yes, your 2FA code is fired out of a literal mortar. Try not to embarrass yourself.',
  5: 'Final boss: rate us 5 / 5. Warning: moving your mouse right resets it to 0. Totally fair.',
};

export default function App() {
  const [step, setStep] = useState(1);
  const [applicantData, setApplicantData] = useState({
    name: '',
    email: '',
    dob: '',
    stats: null,
    phone: '',
    otp: '',
  });
  const [portalFinished, setPortalFinished] = useState(false);

  const {
    errors,
    activeTier,
    highestTier,
    currentInsult,
    muted,
    toggleMute,
    triggerHamsterInsult,
    resetSupervisor,
    startTime,
    canUseDoctorsNote,
  } = useHamsterSupervisor();

  // Warn user on tab close / reload while mid-verification
  useEffect(() => {
    if (portalFinished) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [portalFinished]);

  const advanceToStep = (nextStep) => {
    setStep(nextStep);
    const roast = STEP_ENTRY_SARCASM[nextStep];
    if (roast) {
      triggerHamsterInsult(`Entered Step ${nextStep}`, {
        countError: false,
        silent: true,
        customText: roast,
      });
    }
  };

  const handleDoctorsNoteBypass = () => {
    if (step < 5) {
      const next = step + 1;
      setStep(next);
      triggerHamsterInsult("Doctor's note accepted. Reluctantly skipping stage.", {
        countError: false,
        customText: "Doctor's note accepted. The hamster still judges your coordination.",
      });
    } else {
      setPortalFinished(true);
      resetSupervisor();
      setStep(1);
    }
  };

  const handleResetPortal = () => {
    setPortalFinished(false);
    setApplicantData({ name: '', email: '', dob: '', stats: null, phone: '', otp: '' });
    resetSupervisor();
    setStep(1);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip rainbow-chaos-bg text-neutral-900">
      {/* Counter-scrolling Moiré & random brightness glare surges */}
      <div className="pointer-events-none fixed inset-0 z-0 rainbow-moire-overlay" />
      <div className="pointer-events-none fixed -top-32 -left-32 w-[75vw] h-[75vw] rounded-full z-0 glare-orb-a" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 w-[75vw] h-[75vw] rounded-full z-0 glare-orb-b" />

      {/* Visible drifting sarcastic stickers (pointer-events-none so clicks never block) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-20 select-none opacity-95">
        <div
          className="hidden md:block absolute top-36 left-4 px-3 py-1 rounded-full bg-yellow-300 border-2 border-black font-comic-chaos text-xs font-black text-fuchsia-700 shadow-[3px_3px_0_#000] animate-float-chaos"
          style={{ animationDelay: '0s' }}
        >
          100% HOSTILE COLORS!
        </div>
        <div
          className="hidden md:block absolute top-48 right-6 px-3 py-1 rounded-full bg-cyan-300 border-2 border-black font-mono text-xs font-black text-red-700 shadow-[3px_3px_0_#000] animate-float-chaos"
          style={{ animationDelay: '-2.2s' }}
        >
          YOUR EYES ARE WELCOME 🌈
        </div>
        <div
          className="hidden md:block absolute bottom-24 left-8 px-3 py-1 rounded-md bg-lime-300 border-2 border-black font-comic-chaos text-xs font-black text-indigo-900 shadow-[3px_3px_0_#000] animate-float-chaos"
          style={{ animationDelay: '-4.1s' }}
        >
          🐹 KEYBOARD TRUST: 0%
        </div>
        <div
          className="hidden md:block absolute bottom-28 right-8 px-3 py-1 rounded-md bg-fuchsia-400 border-2 border-black font-mono text-xs font-black text-yellow-200 shadow-[3px_3px_0_#000] animate-float-chaos"
          style={{ animationDelay: '-1.5s' }}
        >
          GOOD LUCK CONCENTRATING!
        </div>
      </div>

      {/* Fixed/Sticky Top Navbar */}
      <SupervisorBar
        step={step}
        totalSteps={5}
        errors={errors}
        activeTier={activeTier}
        currentInsult={currentInsult}
        muted={muted}
        onToggleMute={toggleMute}
        canUseDoctorsNote={canUseDoctorsNote}
        onDoctorsNoteBypass={handleDoctorsNoteBypass}
      />

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Neon Step Pills Strip */}
        <div className="max-w-4xl w-full mx-auto px-4 pt-4">
          <div className="flex flex-wrap items-center justify-center gap-2 bg-neutral-950/95 border-2 border-yellow-300 rounded-xl p-2.5 shadow-[4px_4px_0_#000]">
            {STEP_PILLS.map((pill) => {
              const isActive = step === pill.num;
              const isDone = step > pill.num;
              return (
                <span
                  key={pill.num}
                  className={`px-3 py-1 rounded-md border-2 text-[11px] font-mono font-extrabold tracking-wide transition-all ${
                    isActive
                      ? `${pill.activeBg} border-fuchsia-500 scale-105`
                      : isDone
                      ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300 line-through opacity-80'
                      : `bg-neutral-900 ${pill.border} opacity-80`
                  }`}
                >
                  {pill.label}
                </span>
              );
            })}
          </div>
        </div>

        <main className="max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 flex-1">
          {step === 1 && (
            <Step1IdentityCaptcha
              triggerInsult={triggerHamsterInsult}
              onComplete={({ name, email }) => {
                setApplicantData((prev) => ({ ...prev, name, email: email || '' }));
                advanceToStep(2);
              }}
            />
          )}

          {step === 2 && (
            <Step2OrbitalDob
              triggerInsult={triggerHamsterInsult}
              onComplete={({ dob, stats }) => {
                setApplicantData((prev) => ({ ...prev, dob, stats }));
                advanceToStep(3);
              }}
            />
          )}

          {step === 3 && (
            <Step3RotaryPhone
              triggerInsult={triggerHamsterInsult}
              onComplete={({ phone }) => {
                setApplicantData((prev) => ({ ...prev, phone }));
                advanceToStep(4);
              }}
            />
          )}

          {step === 4 && (
            <Step4BallisticOtp
              phone={applicantData.phone}
              activeTierLevel={activeTier.level}
              triggerInsult={triggerHamsterInsult}
              onComplete={({ otp }) => {
                setApplicantData((prev) => ({ ...prev, otp }));
                advanceToStep(5);
              }}
            />
          )}

          {step === 5 && (
            <Step5ElasticRating
              applicantData={applicantData}
              errors={errors}
              highestTier={highestTier}
              startTime={startTime}
              triggerInsult={triggerHamsterInsult}
              onResetPortal={handleResetPortal}
            />
          )}
        </main>
      </div>

      <Footer
        errors={errors}
        activeTier={activeTier}
        triggerInsult={triggerHamsterInsult}
      />
    </div>
  );
}
