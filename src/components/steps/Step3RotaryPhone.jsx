import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

// Finger stop is at ~4 o'clock (+30 deg = PI/6 radians)
const STOP_ANGLE = Math.PI / 6;

// 1 at ~2 o'clock (-25 deg), going counter-clockwise around to 0 (~5 o'clock visually at +83 deg / -277 deg)
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
const DIGIT_BASE_ANGLES = DIGITS.map((digit, i) => {
  const baseDeg = -25 - i * 28;
  const rad = (baseDeg * Math.PI) / 180;
  // Clockwise rotation needed to hit STOP_ANGLE (+30 deg)
  const targetDelta = STOP_ANGLE - rad;
  return { digit, rad, targetDelta };
});

export default function Step3RotaryPhone({ onComplete, triggerInsult }) {
  const canvasRef = useRef(null);
  const [digits, setDigits] = useState([]);
  const [statusNote, setStatusNote] = useState('Click inside a digit hole and drag clockwise to the metal stop.');
  const [clearProgress, setClearProgress] = useState(0);

  const dialRotationRef = useRef(0); // current rotation in radians
  const activeDigitRef = useRef(null);
  const prevPointerAngleRef = useRef(0);
  const springStateRef = useRef({ active: false, from: 0, startTime: 0, duration: 0, clicksFired: 0, totalClicks: 0 });
  const consecutiveFailsRef = useRef(0);
  const clearTimerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const outerR = 138;
    const holeRingR = 96;
    const holeR = 20;

    const render = (now) => {
      // Spring-back animation
      const spring = springStateRef.current;
      if (spring.active) {
        const t = Math.min(1, (now - spring.startTime) / spring.duration);
        const eased = 1 - Math.pow(1 - t, 2);
        dialRotationRef.current = spring.from * (1 - eased);

        const expectedClickIdx = Math.floor(t * spring.totalClicks);
        if (expectedClickIdx > spring.clicksFired && spring.clicksFired < spring.totalClicks) {
          spring.clicksFired += 1;
          audioEngine.playRotaryClick();
        }

        if (t >= 1) {
          dialRotationRef.current = 0;
          spring.active = false;
        }
      }

      ctx.clearRect(0, 0, W, H);

      // Outer metallic bezel
      const bezelGrad = ctx.createRadialGradient(cx - 20, cy - 25, 20, cx, cy, outerR);
      bezelGrad.addColorStop(0, '#D4D4D8');
      bezelGrad.addColorStop(0.85, '#A1A1AA');
      bezelGrad.addColorStop(1, '#52525B');

      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      // Inner dark number plate (stationary underneath)
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 10, 0, Math.PI * 2);
      ctx.fillStyle = '#1F2937';
      ctx.fill();

      // Stationary white numbers beneath the holes
      ctx.font = 'bold 18px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      DIGIT_BASE_ANGLES.forEach(({ digit, rad }) => {
        const nx = cx + Math.cos(rad) * holeRingR;
        const ny = cy + Math.sin(rad) * holeRingR;

        ctx.beginPath();
        ctx.arc(nx, ny, holeR - 2, 0, Math.PI * 2);
        ctx.fillStyle = '#F9FAFB';
        ctx.fill();

        ctx.fillStyle = '#111827';
        ctx.fillText(digit, nx, ny + 1);
      });

      // Rotating translucent acrylic finger wheel
      const rot = dialRotationRef.current;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      ctx.beginPath();
      ctx.arc(0, 0, outerR - 12, 0, Math.PI * 2);
      DIGIT_BASE_ANGLES.forEach(({ rad }) => {
        const hx = Math.cos(rad) * holeRingR;
        const hy = Math.sin(rad) * holeRingR;
        ctx.moveTo(hx + holeR, hy);
        ctx.arc(hx, hy, holeR, 0, Math.PI * 2, true);
      });
      ctx.fillStyle = 'rgba(229, 231, 235, 0.55)';
      ctx.fill('evenodd');

      // Hole rims
      DIGIT_BASE_ANGLES.forEach(({ digit, rad }) => {
        const hx = Math.cos(rad) * holeRingR;
        const hy = Math.sin(rad) * holeRingR;
        ctx.beginPath();
        ctx.arc(hx, hy, holeR, 0, Math.PI * 2);
        ctx.strokeStyle =
          activeDigitRef.current?.digit === digit ? '#111827' : 'rgba(255,255,255,0.75)';
        ctx.lineWidth = activeDigitRef.current?.digit === digit ? 2.5 : 1.4;
        ctx.stroke();
      });

      // Center cap
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fillStyle = '#E4E4E7';
      ctx.fill();
      ctx.strokeStyle = '#71717A';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#3F3F46';
      ctx.font = 'bold 10px monospace';
      ctx.fillText('HAMSTER', 0, -4);
      ctx.fillText('TELECOM', 0, 8);
      ctx.restore();

      // Fixed angled finger stop bar at ~4 o'clock
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(STOP_ANGLE);
      ctx.beginPath();
      ctx.roundRect(holeRingR - 22, -6, 62, 12, 6);
      const stopGrad = ctx.createLinearGradient(holeRingR - 22, -6, holeRingR + 40, 6);
      stopGrad.addColorStop(0, '#F4F4F5');
      stopGrad.addColorStop(1, '#71717A');
      ctx.fillStyle = stopGrad;
      ctx.fill();
      ctx.strokeStyle = '#3F3F46';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getPointerInfo = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    return {
      x,
      y,
      dx: x - cx,
      dy: y - cy,
      r: Math.hypot(x - cx, y - cy),
      angle: Math.atan2(y - cy, x - cx),
    };
  };

  const recordFailure = (reason, eraseOnThird = true, forcedLineId = null) => {
    consecutiveFailsRef.current += 1;
    triggerInsult(reason, { forcedLineId });
    if (eraseOnThird && consecutiveFailsRef.current >= 3) {
      consecutiveFailsRef.current = 0;
      setDigits((prev) => {
        if (prev.length === 0) return prev;
        setStatusNote('3 consecutive rotary slips! The dial ate your last entered digit.');
        return prev.slice(0, -1);
      });
    }
  };

  const snapDialBack = (withClicks = 0) => {
    const currentRot = dialRotationRef.current;
    if (currentRot <= 0.01) {
      dialRotationRef.current = 0;
      return;
    }
    springStateRef.current = {
      active: true,
      from: currentRot,
      startTime: performance.now(),
      duration: Math.max(220, withClicks * 75),
      clicksFired: 0,
      totalClicks: withClicks,
    };
  };

  const handlePointerDown = (e) => {
    if (digits.length >= 10 || springStateRef.current.active) return;
    const canvas = canvasRef.current;
    const { dx, dy, angle } = getPointerInfo(e);
    const holeRingR = 96;
    const holeR = 20;

    const hit = DIGIT_BASE_ANGLES.find(({ rad }) => {
      const hx = Math.cos(rad) * holeRingR;
      const hy = Math.sin(rad) * holeRingR;
      return Math.hypot(dx - hx, dy - hy) <= holeR + 4;
    });

    if (!hit) {
      triggerInsult('Missed the rotary finger hole');
      setStatusNote('Put your finger inside one of the numbered holes.');
      return;
    }

    activeDigitRef.current = hit;
    prevPointerAngleRef.current = angle;
    dialRotationRef.current = 0;
    canvas.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!activeDigitRef.current) return;
    const { dx, dy, angle } = getPointerInfo(e);
    const active = activeDigitRef.current;

    let delta = angle - prevPointerAngleRef.current;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    prevPointerAngleRef.current = angle;

    const nextRot = dialRotationRef.current + delta;

    // Check counter-clockwise violation
    if (nextRot < -0.18) {
      activeDigitRef.current = null;
      dialRotationRef.current = 0;
      setStatusNote('Counter-clockwise rotation detected! Rotary dials only go one way.');
      recordFailure('Counter-clockwise rotary turn');
      return;
    }

    // Check if cursor slipped way out of the moving finger hole
    const holeAngle = active.rad + Math.max(0, nextRot);
    const hx = Math.cos(holeAngle) * 96;
    const hy = Math.sin(holeAngle) * 96;
    if (Math.hypot(dx - hx, dy - hy) > 54) {
      activeDigitRef.current = null;
      snapDialBack(0);
      setStatusNote('Your finger slipped out of the hole mid-turn!');
      recordFailure('Cursor slipped out of rotary hole');
      return;
    }

    dialRotationRef.current = Math.max(0, Math.min(active.targetDelta, nextRot));
  };

  const handlePointerUp = (e) => {
    const active = activeDigitRef.current;
    if (!active) return;
    activeDigitRef.current = null;

    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const reachedStop = dialRotationRef.current >= active.targetDelta - 0.14;
    if (reachedStop) {
      const clickCount = active.digit === '0' ? 10 : Number(active.digit);
      snapDialBack(clickCount);
      consecutiveFailsRef.current = 0;
      setDigits((prev) => [...prev, active.digit]);
      setStatusNote(`Dialed "${active.digit}". ${9 - digits.length} digits remaining.`);
    } else {
      snapDialBack(0);
      setStatusNote('Released before reaching the metal finger stop! Digit cancelled.');
      recordFailure('Early rotary dial release', true, 9);
    }
  };

  // Hold-for-1.5s Clear Last Digit button
  const startClearHold = () => {
    if (digits.length === 0) return;
    const startedAt = performance.now();
    clearTimerRef.current = setInterval(() => {
      const pct = Math.min(100, ((performance.now() - startedAt) / 1500) * 100);
      setClearProgress(pct);
      if (pct >= 100) {
        clearInterval(clearTimerRef.current);
        clearTimerRef.current = null;
        setClearProgress(0);
        setDigits((prev) => prev.slice(0, -1));
        setStatusNote('Last digit painfully erased.');
      }
    }, 30);
  };

  const cancelClearHold = () => {
    if (clearTimerRef.current) {
      clearInterval(clearTimerRef.current);
      clearTimerRef.current = null;
      setClearProgress(0);
    }
  };

  const formatSlots = () => {
    const groups = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8, 9],
    ];
    return groups.map((group, gIdx) => (
      <div key={gIdx} className="flex gap-1.5">
        {group.map((slotIdx) => (
          <div
            key={slotIdx}
            className="w-6 h-9 border-b-2 border-neutral-800 flex items-center justify-center text-xl font-mono font-semibold text-neutral-900"
          >
            {digits[slotIdx] ?? ''}
          </div>
        ))}
      </div>
    ));
  };

  const formattedPhone = `+1 (${digits.slice(0, 3).join('')}) ${digits.slice(3, 6).join('')}-${digits
    .slice(6, 10)
    .join('')}`;

  return (
    <div className="max-w-lg mx-auto bg-[#F4F5F0] border border-neutral-300 rounded-xl shadow-sm p-6 sm:p-8">
      <div className="flex items-baseline justify-between mb-5">
        <h2 className="text-base font-medium text-neutral-800">Phone number</h2>
        <span className="text-base font-mono font-semibold text-neutral-700">+1</span>
      </div>

      {/* 10 underline slots: _ _ _   _ _ _   _ _ _ _ */}
      <div className="flex items-center justify-center gap-4 mb-6">{formatSlots()}</div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={310}
          height={310}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="cursor-grab active:cursor-grabbing touch-none select-none"
        />
      </div>

      <p className="text-xs text-center text-neutral-600 mt-3 min-h-[1.25rem]">{statusNote}</p>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onPointerDown={startClearHold}
          onPointerUp={cancelClearHold}
          onPointerLeave={cancelClearHold}
          disabled={digits.length === 0}
          className="relative overflow-hidden px-3 py-2 text-xs font-mono border border-neutral-400 rounded bg-white text-neutral-700 disabled:opacity-40 select-none"
        >
          <span
            className="absolute inset-y-0 left-0 bg-red-200/70 transition-none"
            style={{ width: `${clearProgress}%` }}
          />
          <span className="relative z-10">Hold 1.5s: Clear Last Digit</span>
        </button>

        <div className="flex items-center gap-2">
          {/* TEMP DEV BYPASS — remove after completion */}
          <button
            type="button"
            onClick={() =>
              onComplete({
                phone: digits.length === 10 ? formattedPhone : '+1 (555) 867-5309',
              })
            }
            className="px-3 py-2 text-xs font-mono border border-dashed border-amber-500 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded transition-colors"
          >
            Temp Skip Phone →
          </button>

          <button
            type="button"
            disabled={digits.length < 10}
            onClick={() => onComplete({ phone: formattedPhone })}
            className="px-4 py-2 text-sm font-medium rounded bg-neutral-900 text-white disabled:bg-neutral-300 disabled:text-neutral-500 hover:bg-neutral-800 transition-colors"
          >
            Verify Phone Number →
          </button>
        </div>
      </div>
    </div>
  );
}
