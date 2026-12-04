import React, { useEffect, useState } from 'react';
import SupervisorBar from './components/SupervisorBar';
import Footer from './components/Footer';
import Step1IdentityCaptcha from './components/steps/Step1IdentityCaptcha';
import Step2OrbitalDob from './components/steps/Step2OrbitalDob';
import Step3RotaryPhone from './components/steps/Step3RotaryPhone';
import Step4BallisticOtp from './components/steps/Step4BallisticOtp';
import Step5ElasticRating from './components/steps/Step5ElasticRating';
import {
  StepAudioVirusTrap,
  DetailsGauntletPage,
  SurvivalPage,
} from './components/steps/PostRatingPages';
import { useHamsterSupervisor } from './hooks/useHamsterSupervisor';

const STEP_PILLS = [
  { num: 1, label: 'STEP 1: HOSTILE LOGIN', border: 'border-yellow-300 text-yellow-300', activeBg: 'bg-yellow-300 text-black shadow-[0_0_16px_#FF00E5]' },
  { num: 2, label: 'STEP 2: SOLAR DOB', border: 'border-cyan-400 text-cyan-300', activeBg: 'bg-cyan-300 text-black shadow-[0_0_16px_#00E5FF]' },
  { num: 3, label: 'STEP 3: SECURITY CHECK', border: 'border-rose-400 text-rose-300', activeBg: 'bg-rose-400 text-black shadow-[0_0_16px_#FF3B3B]' },
  { num: 4, label: 'STEP 4: ROTARY DIALER', border: 'border-emerald-400 text-emerald-300', activeBg: 'bg-emerald-300 text-black shadow-[0_0_16px_#00FF55]' },
  { num: 5, label: 'STEP 5: BALLISTIC OTP', border: 'border-fuchsia-400 text-fuchsia-300', activeBg: 'bg-fuchsia-400 text-black shadow-[0_0_16px_#FF00E5]' },
  { num: 6, label: 'STEP 6: ELASTIC RATING', border: 'border-amber-300 text-amber-300', activeBg: 'bg-amber-300 text-black shadow-[0_0_16px_#FFEE00]' },
  { num: 7, label: 'STEP 7: DETAILS FORM', border: 'border-pink-400 text-pink-300', activeBg: 'bg-pink-400 text-black shadow-[0_0_16px_#FF4FD8]' },
  { num: 8, label: 'STEP 8: SURVIVAL', border: 'border-lime-400 text-lime-300', activeBg: 'bg-lime-400 text-black shadow-[0_0_16px_#2EE56B]' },
];

const STEP_ENTRY_SARCASM = {
  2: 'Oh, you survived Step 1? Verify humanity, do maths study — now drag an entire planet around the Sun just to tell us your birthday.',
  3: 'Surprise! Unskippable sponsored intermission before your phone number. Good luck finding the real close button!',
  4: 'Modern phones were too convenient. Enjoy 1958 rotary finger torture.',
  5: 'Yes, your 2FA code is fired out of a literal mortar. Verify humanity, do maths study!',
  6: 'Rate us 5 / 5. Warning: it starts at 0 and dragging right resets it. Totally fair.',
  7: 'You thought Rating was the end? Welcome to the Citizen Registration Form. Verify humanity, do maths study!',
  8: 'Wait... you actually survived? Fine. Collect your sarcastic survival certificate and leave.',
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
  const [finalProfile, setFinalProfile] = useState({});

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
    if (step < 8) {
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
    setFinalProfile({});
    setApplicantData({ name: '', email: '', dob: '', stats: null, phone: '', otp: '' });
    resetSupervisor();
    setStep(1);
  };

  const applicantName = applicantData.name || 'Applicant';

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip text-neutral-900">
      <div className="pointer-events-none fixed inset-0 z-0 rainbow-chaos-bg" />
      <div className="pointer-events-none fixed inset-0 z-0 rainbow-moire-overlay" />
      <div className="pointer-events-none fixed -top-32 -left-32 w-[75vw] h-[75vw] rounded-full z-0 glare-orb-a" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 w-[75vw] h-[75vw] rounded-full z-0 glare-orb-b" />

      {/* 4-Corner Border Sarcastic One-Liners */}
      <div className="pointer-events-none fixed top-40 left-2 z-20 hidden lg:block -rotate-2 bg-black/90 text-[#ffe600] border-2 border-[#ffe600] rounded-lg px-3 py-1 font-jetbrains-mono text-[10px] font-bold shadow-[3px_3px_0_#ff4fd8] opacity-90 whitespace-nowrap">
        “Verify humanity! Do maths study!”
      </div>
      <div className="pointer-events-none fixed top-40 right-2 z-20 hidden lg:block rotate-2 bg-black/90 text-[#18d2ff] border-2 border-[#18d2ff] rounded-lg px-3 py-1 font-jetbrains-mono text-[10px] font-bold shadow-[3px_3px_0_#ffe600] opacity-90 whitespace-nowrap">
        “Even a potato clicks faster than you.”
      </div>
      <div className="pointer-events-none fixed bottom-16 left-2 z-20 hidden lg:block rotate-1 bg-black/90 text-[#2ee56b] border-2 border-[#2ee56b] rounded-lg px-3 py-1 font-jetbrains-mono text-[10px] font-bold shadow-[3px_3px_0_#000] opacity-90 whitespace-nowrap">
        “Still here? Dignity remaining: 0%.”
      </div>
      <div className="pointer-events-none fixed bottom-16 right-2 z-20 hidden lg:block -rotate-1 bg-black/90 text-[#ff4fd8] border-2 border-[#ff4fd8] rounded-lg px-3 py-1 font-jetbrains-mono text-[10px] font-bold shadow-[3px_3px_0_#18d2ff] opacity-90 whitespace-nowrap">
        “Yes, this UI hates you personally.”
      </div>

      <SupervisorBar
        step={step}
        totalSteps={8}
        errors={errors}
        activeTier={activeTier}
        currentInsult={currentInsult}
        muted={muted}
        onToggleMute={toggleMute}
        canUseDoctorsNote={canUseDoctorsNote}
        onDoctorsNoteBypass={handleDoctorsNoteBypass}
      />

      <div className="relative z-10 flex-1 flex flex-col">
        {/* Step Pills Strip */}
        <div className="max-w-5xl w-full mx-auto px-4 pt-4">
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
            <StepAudioVirusTrap
              applicantName={applicantName}
              triggerInsult={triggerHamsterInsult}
              onComplete={() => advanceToStep(4)}
            />
          )}

          {step === 4 && (
            <Step3RotaryPhone
              triggerInsult={triggerHamsterInsult}
              onComplete={({ phone }) => {
                setApplicantData((prev) => ({ ...prev, phone }));
                advanceToStep(5);
              }}
            />
          )}

          {step === 5 && (
            <Step4BallisticOtp
              phone={applicantData.phone}
              activeTierLevel={activeTier.level}
              triggerInsult={triggerHamsterInsult}
              onComplete={({ otp }) => {
                setApplicantData((prev) => ({ ...prev, otp }));
                advanceToStep(6);
              }}
            />
          )}

          {step === 6 && (
            <Step5ElasticRating
              applicantData={applicantData}
              errors={errors}
              highestTier={highestTier}
              startTime={startTime}
              triggerInsult={triggerHamsterInsult}
              onContinueAfterRating={() => advanceToStep(7)}
              onResetPortal={handleResetPortal}
            />
          )}

          {step === 7 && (
            <DetailsGauntletPage
              applicantName={applicantName}
              triggerInsult={triggerHamsterInsult}
              onComplete={(profile) => {
                setFinalProfile(profile || {});
                setPortalFinished(true);
                advanceToStep(8);
              }}
            />
          )}

          {step === 8 && (
            <SurvivalPage
              applicantName={applicantName}
              profile={finalProfile}
              applicantData={applicantData}
              errors={errors}
              highestTier={highestTier}
              startTime={startTime}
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
