import React, { useEffect, useState } from 'react';
import SupervisorBar from './components/SupervisorBar';
import Step1IdentityCaptcha from './components/steps/Step1IdentityCaptcha';
import Step2OrbitalDob from './components/steps/Step2OrbitalDob';
import Step3RotaryPhone from './components/steps/Step3RotaryPhone';
import Step4BallisticOtp from './components/steps/Step4BallisticOtp';
import Step5ElasticRating from './components/steps/Step5ElasticRating';
import { useHamsterSupervisor } from './hooks/useHamsterSupervisor';

export default function App() {
  const [step, setStep] = useState(1);
  const [applicantData, setApplicantData] = useState({
    name: '',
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

  const handleDoctorsNoteBypass = () => {
    if (step < 5) {
      setStep((s) => s + 1);
      triggerHamsterInsult("Doctor's note accepted. Reluctantly skipping stage.", {
        countError: false,
      });
    } else {
      setPortalFinished(true);
      resetSupervisor();
      setStep(1);
    }
  };

  const handleResetPortal = () => {
    setPortalFinished(false);
    setApplicantData({ name: '', dob: '', stats: null, phone: '', otp: '' });
    resetSupervisor();
    setStep(1);
  };

  const isDarkTheme = step === 4;

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDarkTheme ? 'bg-[#141414] text-neutral-100' : 'bg-[#F5F6F2] text-neutral-900'
      }`}
    >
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
        isDarkTheme={isDarkTheme}
      />

      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {step === 1 && (
          <Step1IdentityCaptcha
            triggerInsult={triggerHamsterInsult}
            onComplete={({ name }) => {
              setApplicantData((prev) => ({ ...prev, name }));
              setStep(2);
            }}
          />
        )}

        {step === 2 && (
          <Step2OrbitalDob
            triggerInsult={triggerHamsterInsult}
            onComplete={({ dob, stats }) => {
              setApplicantData((prev) => ({ ...prev, dob, stats }));
              setStep(3);
            }}
          />
        )}

        {step === 3 && (
          <Step3RotaryPhone
            triggerInsult={triggerHamsterInsult}
            onComplete={({ phone }) => {
              setApplicantData((prev) => ({ ...prev, phone }));
              setStep(4);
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
              setStep(5);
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
  );
}
