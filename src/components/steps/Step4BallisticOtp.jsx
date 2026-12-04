import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

function generateOtp() {
  return '994' + Array.from({ length: 3 }, () => Math.floor(Math.random() * 10)).join('');
}

export default function Step4BallisticOtp({ phone, activeTierLevel, onComplete, triggerInsult }) {
  const canvasRef = useRef(null);

  const [targetOtp, setTargetOtp] = useState(() => generateOtp());
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [enteredDigits, setEnteredDigits] = useState([]);
  const [otpsAttempted, setOtpsAttempted] = useState(67);
  const [flashState, setFlashState] = useState(null); // { index, type: 'error' | 'ok' }
  const [completed, setCompleted] = useState(false);

  const stateRef = useRef({
    charging: false,
    charge: 0, // 0..1
    flying: false,
    orbY: 372, // starts on plunger at bottom
    vy: 0,
    peakDigit: 0,
    bounced: false,
    particles: [],
    lastNotch: -1,
  });

  const targetOtpRef = useRef(targetOtp);
  const enteredRef = useRef(enteredDigits);
  const tierLevelRef = useRef(activeTierLevel);

  useEffect(() => {
    targetOtpRef.current = targetOtp;
  }, [targetOtp]);
  useEffect(() => {
    enteredRef.current = enteredDigits;
  }, [enteredDigits]);
  useEffect(() => {
    tierLevelRef.current = activeTierLevel;
  }, [activeTierLevel]);

  // 45-second SMS OTP expiry countdown
  useEffect(() => {
    if (completed) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          const next = generateOtp();
          setTargetOtp(next);
          setEnteredDigits([]);
          triggerInsult('OTP expired before ballistic completion');
          return 45;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [completed, triggerInsult]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const W = canvas.width;
    const H = canvas.height;
    const trackX = W / 2;
    const domeY = 44;
    const topNotchY = 76; // Digit 9
    const bottomNotchY = 342; // Digit 0
    const plungerRestY = 382;
    const notchSpacing = (bottomNotchY - topNotchY) / 9;

    const yToDigit = (y) => {
      const clamped = Math.max(topNotchY, Math.min(bottomNotchY, y));
      const idxFromBottom = Math.round((bottomNotchY - clamped) / notchSpacing);
      return Math.max(0, Math.min(9, idxFromBottom));
    };

    const spawnSparks = (x, y, color = '#F97316', count = 24) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 4.5;
        stateRef.current.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1,
          life: 1,
          color,
        });
      }
    };

    const resolveShot = (landedDigit) => {
      const currentIdx = enteredRef.current.length;
      if (currentIdx >= 6) return;
      const expected = Number(targetOtpRef.current[currentIdx]);
      setOtpsAttempted((n) => n + 1);

      if (landedDigit === expected) {
        audioEngine.playMortarSpark(true);
        const updated = [...enteredRef.current, String(landedDigit)];
        setEnteredDigits(updated);
        setFlashState({ index: currentIdx, type: 'ok' });
        setTimeout(() => setFlashState(null), 350);

        if (updated.length === 6) {
          setCompleted(true);
        }
      } else {
        audioEngine.playMortarSpark(false);
        triggerInsult(`Fired ${landedDigit} instead of ${expected}`);
        setFlashState({ index: currentIdx, type: 'error' });
        setTimeout(() => setFlashState(null), 450);

        // Level 5-6 wipes the entire sequence; lower levels keep prior digits
        if (tierLevelRef.current >= 5) {
          setEnteredDigits([]);
        }
      }
    };

    const render = () => {
      const st = stateRef.current;

      // Update physics
      if (st.charging && !st.flying) {
        st.charge = Math.min(1, st.charge + 0.018);
        st.orbY = plungerRestY + st.charge * 34;
      } else if (st.flying) {
        st.vy += 0.48; // gravity deceleration upward (positive is down)
        st.orbY += st.vy;

        const currentDigit = yToDigit(st.orbY);
        if (currentDigit > st.peakDigit) {
          st.peakDigit = currentDigit;
        }

        // Red dome bumper collision
        if (st.orbY <= domeY + 18 && st.vy < 0) {
          st.orbY = domeY + 18;
          st.vy = Math.abs(st.vy) * 0.42;
          st.bounced = true;
          st.peakDigit = 9;
          spawnSparks(trackX, domeY + 18, '#EF4444', 18);
        }

        // Peak reached (velocity crosses >= 0 after rising, or settled back after bounce)
        if (st.vy >= 0 && (!st.bounced || st.vy > 2.2)) {
          const capturedDigit = st.bounced ? yToDigit(st.orbY) : st.peakDigit;
          const notchY = bottomNotchY - capturedDigit * notchSpacing;
          spawnSparks(trackX, notchY, '#F97316', 28);
          st.flying = false;
          st.orbY = plungerRestY;
          st.vy = 0;
          st.charge = 0;
          st.bounced = false;
          resolveShot(capturedDigit);
        } else if (st.orbY >= plungerRestY) {
          st.flying = false;
          st.orbY = plungerRestY;
          st.vy = 0;
          st.charge = 0;
          st.bounced = false;
          resolveShot(0);
        }
      }

      // Draw background
      ctx.clearRect(0, 0, W, H);

      // Vertical launch rail
      ctx.strokeStyle = '#3F3F46';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(trackX, domeY + 10);
      ctx.lineTo(trackX, plungerRestY + 26);
      ctx.stroke();

      // Red semi-circular dome bumper at top
      ctx.beginPath();
      ctx.arc(trackX, domeY + 8, 28, Math.PI, 0);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.strokeStyle = '#FCA5A5';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Digit notches 0..9
      ctx.font = 'bold 14px ui-monospace, SFMono-Regular, monospace';
      ctx.textBaseline = 'middle';
      const activePreview = st.flying ? yToDigit(st.orbY) : -1;

      for (let d = 0; d <= 9; d++) {
        const ny = bottomNotchY - d * notchSpacing;
        const isHighlighted = activePreview === d;

        ctx.beginPath();
        ctx.moveTo(trackX - 18, ny);
        ctx.lineTo(trackX + 18, ny);
        ctx.strokeStyle = isHighlighted ? '#F97316' : '#52525B';
        ctx.lineWidth = isHighlighted ? 2.5 : 1.5;
        ctx.stroke();

        ctx.fillStyle = isHighlighted ? '#FB923C' : '#A1A1AA';
        ctx.textAlign = 'right';
        ctx.fillText(String(d), trackX - 28, ny);
        ctx.textAlign = 'left';
        ctx.fillText(String(d), trackX + 28, ny);
      }

      // Tapered launch plunger at base
      const plungerTop = plungerRestY + st.charge * 34;
      ctx.fillStyle = '#27272A';
      ctx.strokeStyle = st.charging ? '#F97316' : '#52525B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trackX - 20, plungerTop + 8);
      ctx.lineTo(trackX + 20, plungerTop + 8);
      ctx.lineTo(trackX + 13, H - 12);
      ctx.lineTo(trackX - 13, H - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Charge meter bar on right side
      ctx.fillStyle = '#27272A';
      ctx.fillRect(W - 26, 90, 10, 260);
      const barH = 260 * st.charge;
      const barGrad = ctx.createLinearGradient(0, 350, 0, 90);
      barGrad.addColorStop(0, '#FACC15');
      barGrad.addColorStop(0.6, '#F97316');
      barGrad.addColorStop(1, '#EF4444');
      ctx.fillStyle = barGrad;
      ctx.fillRect(W - 26, 350 - barH, 10, barH);

      // Glowing fireball orb
      const orbY = st.orbY;
      const orbGlow = ctx.createRadialGradient(trackX, orbY, 2, trackX, orbY, 20 + st.charge * 10);
      orbGlow.addColorStop(0, '#FEF08A');
      orbGlow.addColorStop(0.45, '#F97316');
      orbGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.beginPath();
      ctx.arc(trackX, orbY, 22 + st.charge * 10, 0, Math.PI * 2);
      ctx.fillStyle = orbGlow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(trackX, orbY, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#FDBA74';
      ctx.fill();

      // Sparks
      st.particles = st.particles.filter((p) => p.life > 0.03);
      st.particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life *= 0.92;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [triggerInsult]);

  const beginCharge = (e) => {
    if (completed || stateRef.current.flying) return;
    stateRef.current.charging = true;
    stateRef.current.charge = 0.05;
    try {
      e?.currentTarget?.setPointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  const releaseCharge = (e) => {
    try {
      e?.currentTarget?.releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
    const st = stateRef.current;
    if (!st.charging || st.flying) return;
    st.charging = false;
    st.flying = true;
    st.peakDigit = 0;
    st.bounced = false;
    // Map charge 0..1 to initial upward velocity (-8.5 to -23.5)
    st.vy = -(8.5 + st.charge * 15.2);
    st.orbY = 365;
    audioEngine.playMortarWhoosh();
  };

  return (
    <div className="max-w-xl mx-auto dark-telemetry-grid border border-neutral-800 rounded-xl shadow-2xl p-6 text-neutral-100">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-widest text-orange-400">
            2FA Ballistic Telemetry
          </span>
          <h2 className="text-lg font-semibold text-white">6-Digit Verification</h2>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono bg-neutral-900 border border-neutral-700 text-neutral-300">
          {otpsAttempted} OTPs entered
        </span>
      </div>

      {/* Simulated SMS target banner */}
      <div className="mb-5 p-3 rounded-lg bg-neutral-900/90 border border-neutral-800 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-neutral-300">
          <span className="text-neutral-500">SMS to {phone || '+1 (555) 867-5309'}:</span>{' '}
          Your code is{' '}
          <strong className="font-mono text-base tracking-widest text-orange-400 ml-1">
            {targetOtp}
          </strong>
        </div>
        <span
          className={`text-xs font-mono px-2 py-0.5 rounded ${
            secondsLeft <= 10 ? 'bg-red-950 text-red-400' : 'bg-neutral-800 text-neutral-400'
          }`}
        >
          Expires in {secondsLeft}s
        </span>
      </div>

      {/* 6 OTP Boxes (48x56px) */}
      <div className="flex justify-center gap-2.5 mb-5">
        {Array.from({ length: 6 }).map((_, idx) => {
          const val = enteredDigits[idx];
          const isActive = idx === enteredDigits.length && !completed;
          const isError = flashState?.index === idx && flashState?.type === 'error';

          let borderClass = 'border-neutral-700 bg-neutral-900/80';
          if (completed) {
            borderClass = 'border-[#22C55E] bg-emerald-950/30 shadow-[0_0_12px_rgba(34,197,94,0.3)]';
          } else if (isError) {
            borderClass = 'border-red-500 bg-red-950/50 animate-micro-shake';
          } else if (val !== undefined) {
            borderClass = 'border-[#22C55E] bg-neutral-900';
          } else if (isActive) {
            borderClass = 'border-[#F97316] shadow-[0_0_12px_rgba(249,115,22,0.35)] bg-neutral-900';
          }

          return (
            <div
              key={idx}
              className={`w-[48px] h-[56px] rounded-lg border-2 flex items-center justify-center font-mono text-2xl font-bold transition-all ${borderClass}`}
            >
              {val ?? ''}
            </div>
          );
        })}
      </div>

      {/* Vertical Ballistic Mortar Launcher Canvas */}
      <div className="flex flex-col items-center">
        <canvas
          ref={canvasRef}
          width={260}
          height={430}
          onPointerDown={beginCharge}
          onPointerUp={releaseCharge}
          onPointerCancel={releaseCharge}
          className="cursor-pointer touch-none select-none rounded-lg border border-neutral-800 bg-[#141414]"
        />

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={completed}
            onPointerDown={beginCharge}
            onPointerUp={releaseCharge}
            onPointerCancel={releaseCharge}
            className="px-5 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-500 active:bg-orange-700 disabled:opacity-40 text-white text-xs font-mono uppercase tracking-wider select-none"
          >
            Hold &amp; Release Plunger to Fire
          </button>

          {completed ? (
            <button
              type="button"
              onClick={() => onComplete({ otp: enteredDigits.join('') })}
              className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono uppercase tracking-wider"
            >
              OTP Verified — Continue →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onComplete({ otp: targetOtp })}
              className="px-4 py-2.5 rounded-lg border border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 text-xs font-mono uppercase tracking-wider"
            >
              Temp Bypass OTP →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
