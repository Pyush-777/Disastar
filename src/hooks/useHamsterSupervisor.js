import { useCallback, useEffect, useRef, useState } from 'react';
import { ALL_INSULTS_BY_ID, getTierForErrorCount } from '../data/insults';
import { audioEngine } from '../utils/audioEngine';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Manages global failure tracking, 6-tier escalating insult queue, audio mute state,
 * and emergency doctor's note bypass eligibility.
 */
export function useHamsterSupervisor() {
  const [errors, setErrors] = useState(0);
  const [highestTier, setHighestTier] = useState(1);
  const [muted, setMuted] = useState(false);
  const [startTime] = useState(() => Date.now());
  const [currentInsult, setCurrentInsult] = useState({
    id: 0,
    level: 1,
    tierName: 'Mild Disappointment',
    text: 'Verify humanity! Do maths study! Oh look, another human who thinks they can fill out a form. Good luck surviving Step 1.',
    context: 'System Ready',
    tick: 0,
  });

  // Non-repeating shuffled pools per level (1..6)
  const poolsRef = useRef({});
  const lastInsultIdRef = useRef(null);

  useEffect(() => {
    audioEngine.setMuted(muted);
  }, [muted]);

  const drawFromTier = useCallback((tier) => {
    let pool = poolsRef.current[tier.level];
    if (!pool || pool.length === 0) {
      pool = shuffleArray(tier.lines);
      // Avoid immediate repeat across pool refill boundary
      if (pool.length > 1 && pool[0].id === lastInsultIdRef.current) {
        [pool[0], pool[1]] = [pool[1], pool[0]];
      }
      poolsRef.current[tier.level] = pool;
    }
    const line = pool.shift();
    lastInsultIdRef.current = line.id;
    return line;
  }, []);

  /**
   * Increments global failure count (unless options.increment === false),
   * picks an appropriate canonical insult (or forcedLineId when specified by PRD),
   * and plays the hamster squeak SFX.
   */
  const triggerHamsterInsult = useCallback(
    (context = 'General Slip', options = {}) => {
      const { forcedLineId = null, countError = true, silent = false, customText = null } = options;

      setErrors((prevErrors) => {
        const nextErrors = countError ? prevErrors + 1 : prevErrors;
        const tier = getTierForErrorCount(nextErrors);

        setHighestTier((prevMax) => Math.max(prevMax, tier.level));

        let chosen;
        if (customText) {
          chosen = { id: 0, text: customText, level: tier.level, tierName: tier.name };
        } else if (forcedLineId && ALL_INSULTS_BY_ID[forcedLineId]) {
          chosen = ALL_INSULTS_BY_ID[forcedLineId];
          lastInsultIdRef.current = chosen.id;
        } else {
          const line = drawFromTier(tier);
          chosen = { ...line, level: tier.level, tierName: tier.name };
        }

        setCurrentInsult((prev) => ({
          id: chosen.id,
          level: tier.level,
          tierName: tier.name,
          text: chosen.text,
          context,
          tick: prev.tick + 1,
        }));

        return nextErrors;
      });

      if (!silent) {
        audioEngine.playHamsterSqueak();
      }
    },
    [drawFromTier]
  );

  const toggleMute = useCallback(() => {
    setMuted((m) => !m);
  }, []);

  const resetSupervisor = useCallback(() => {
    setErrors(0);
    setHighestTier(1);
    poolsRef.current = {};
    lastInsultIdRef.current = null;
    setCurrentInsult({
      id: 0,
      level: 1,
      tierName: 'Mild Disappointment',
      text: 'Portal reset. The hamster refuses to believe it will go better this time.',
      context: 'Restarted',
      tick: 0,
    });
  }, []);

  const activeTier = getTierForErrorCount(errors);

  return {
    errors,
    activeTier,
    highestTier,
    currentInsult,
    muted,
    toggleMute,
    triggerHamsterInsult,
    resetSupervisor,
    startTime,
    canUseDoctorsNote: errors >= 15,
  };
}
