import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

const MS_PER_DAY = 86400000;
const DAYS_PER_YEAR = 365.25;
// Base reference epoch: Jan 1, 2000 00:00:00 UTC
const EPOCH_MS = Date.UTC(2000, 0, 1);

function computeExactAgeStats(dobDate) {
  const now = new Date();
  let years = now.getFullYear() - dobDate.getFullYear();
  let months = now.getMonth() - dobDate.getMonth();
  let days = now.getDate() - dobDate.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.max(0, Math.floor((now.getTime() - dobDate.getTime()) / MS_PER_DAY));
  const hoursSlept = Math.round(totalDays * 8);
  const mondaysSurvived = Math.floor(totalDays / 7);
  const orbitsCompleted = (totalDays / DAYS_PER_YEAR).toFixed(3);

  return { years, months, days, totalDays, hoursSlept, mondaysSurvived, orbitsCompleted };
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function Step2OrbitalDob({ onComplete, triggerInsult }) {
  const canvasRef = useRef(null);
  // Continuous unwrapped angle in radians; 0 = Jan 1, 2000
  const angleRef = useRef(0);
  const draggingRef = useRef(false);
  const lastPointerAngleRef = useRef(0);
  const slipCooldownRef = useRef(0);
  const trailsRef = useRef([]);

  const [dobMs, setDobMs] = useState(EPOCH_MS);
  const dobMsRef = useRef(EPOCH_MS);
  const [meltdownStage, setMeltdownStage] = useState(0); // 0=idle, 1..4=meltdown
  const [panicLog, setPanicLog] = useState('');
  const [stats, setStats] = useState(null);

  const meltdownStartRef = useRef(0);
  const meltdownStageRef = useRef(0);
  const lastAlarmRef = useRef(0);

  useEffect(() => {
    meltdownStageRef.current = meltdownStage;
  }, [meltdownStage]);

  const updateDateFromAngle = (angle) => {
    const yearsOffset = angle / (Math.PI * 2);
    const msOffset = yearsOffset * DAYS_PER_YEAR * MS_PER_DAY;
    // Clamp between 1905 and today
    const minMs = Date.UTC(1905, 0, 1);
    const maxMs = Date.now() - MS_PER_DAY;
    const clamped = Math.max(minMs, Math.min(maxMs, EPOCH_MS + msOffset));
    const clampedAngle = ((clamped - EPOCH_MS) / (DAYS_PER_YEAR * MS_PER_DAY)) * Math.PI * 2;
    angleRef.current = clampedAngle;
    dobMsRef.current = clamped;
    setDobMs(clamped);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2 + 24;
    const cy = H / 2;
    const rx = 185;
    const ry = 102;
    const sunX = cx - 72; // Offset to left focus
    const sunY = cy;

    const render = (now) => {
      const stage = meltdownStageRef.current;

      // Handle meltdown animation progression
      if (stage >= 1 && stage <= 3) {
        const elapsed = (now - meltdownStartRef.current) / 1000;

        if (elapsed < 1.0) {
          if (stage !== 1) {
            setMeltdownStage(1);
            setPanicLog('Calculating your age... Measuring revolutions Earth has completed since your arrival.');
          }
          angleRef.current += 0.04;
        } else if (elapsed < 2.2) {
          if (stage !== 2) {
            setMeltdownStage(2);
            setPanicLog('ORBITAL VELOCITY EXCEEDING SAFE THRESHOLDS — SOLAR MASS FLUCTUATING...');
          }
          const accel = 0.08 + (elapsed - 1.0) * 0.32;
          angleRef.current += accel;
          if (now - lastAlarmRef.current > 240) {
            audioEngine.playOrbitalAlarm(1.2);
            lastAlarmRef.current = now;
          }
        } else if (elapsed < 3.5) {
          if (stage !== 3) {
            setMeltdownStage(3);
          }
          angleRef.current += 0.55;
          if (elapsed < 2.65) {
            setPanicLog('WARNING: YOUR EXISTENCE HAS DISTURBED THE PLANETARY BALANCE.');
          } else if (elapsed < 3.1) {
            setPanicLog('NASA HAS BEEN NOTIFIED. THEY HAVE DECLINED TO RESPOND.');
          } else {
            setPanicLog('The hamster is currently negotiating with the Sun.');
          }
          if (now - lastAlarmRef.current > 160) {
            audioEngine.playOrbitalAlarm(2.1);
            lastAlarmRef.current = now;
          }
        } else {
          // Stage 4: Abrupt halt
          setMeltdownStage(4);
          setPanicLog('ORBITAL STABILIZATION COMPLETE. EXISTENCE VERIFIED.');
          setStats(computeExactAgeStats(new Date(dobMsRef.current)));
        }
      }

      // Draw space background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, W, H);

      // Subtle background stars
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 28; i++) {
        const sx = ((i * 97 + 19) % (W - 20)) + 10;
        const sy = ((i * 53 + 31) % (H - 20)) + 10;
        ctx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
      }

      // Orbit path
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = stage === 2 || stage === 3 ? '#FBBF24' : '#FFFFFF';
      ctx.lineWidth = 1.5;
      if (stage === 2 || stage === 3) {
        ctx.setLineDash([6, 6]);
        ctx.lineDashOffset = -now * 0.08;
      }
      ctx.stroke();
      ctx.restore();

      // Sun at left focus
      const pulse = stage === 2 || stage === 3 ? Math.sin(now * 0.025) * 6 : 0;
      const sunRadius = 24 + pulse;
      const sunGrad = ctx.createRadialGradient(sunX - 4, sunY - 4, 4, sunX, sunY, sunRadius + 10);
      sunGrad.addColorStop(0, '#FEF08A');
      sunGrad.addColorStop(0.55, '#F59E0B');
      sunGrad.addColorStop(0.85, '#EA580C');
      sunGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');

      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRadius + 10, 0, Math.PI * 2);
      ctx.fillStyle = sunGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();

      // Sun surface texture speckles
      ctx.fillStyle = 'rgba(254, 240, 138, 0.5)';
      for (let i = 0; i < 5; i++) {
        const a = i * 1.3 + now * 0.0005;
        ctx.beginPath();
        ctx.arc(sunX + Math.cos(a) * 10, sunY + Math.sin(a) * 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Earth position on ellipse
      const theta = angleRef.current;
      const ex = cx + Math.cos(theta) * rx;
      const ey = cy + Math.sin(theta) * ry;

      if (stage === 2 || stage === 3) {
        trailsRef.current.push({ x: ex, y: ey });
        if (trailsRef.current.length > 20) trailsRef.current.shift();
      } else if (trailsRef.current.length > 0) {
        trailsRef.current = [];
      }

      // Motion trails in meltdown
      trailsRef.current.forEach((pt, idx) => {
        const alpha = (idx + 1) / trailsRef.current.length;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 6 * alpha + 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.45})`;
        ctx.fill();
      });

      // Earth sprite (blue ocean + green landmasses)
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#2563EB';
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(ex - 4, ey - 3, 5, 0, Math.PI * 2);
      ctx.arc(ex + 5, ey + 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(ex, ey, 11, 0, Math.PI * 2);
      ctx.strokeStyle = draggingRef.current ? '#93C5FD' : '#FFFFFF';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e) => {
    if (meltdownStage !== 0) return;
    const canvas = canvasRef.current;
    const { x, y } = getCanvasCoords(e);
    const cx = canvas.width / 2 + 24;
    const cy = canvas.height / 2;
    const ex = cx + Math.cos(angleRef.current) * 185;
    const ey = cy + Math.sin(angleRef.current) * 102;

    const dist = Math.hypot(x - ex, y - ey);
    if (dist <= 32) {
      draggingRef.current = true;
      lastPointerAngleRef.current = Math.atan2((y - cy) / 102, (x - cx) / 185);
      canvas.setPointerCapture(e.pointerId);
    } else {
      triggerInsult('Clicked empty space instead of Earth');
    }
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current || meltdownStage !== 0) return;
    const canvas = canvasRef.current;
    const { x, y } = getCanvasCoords(e);
    const cx = canvas.width / 2 + 24;
    const cy = canvas.height / 2;

    // Normalized elliptical distance check for off-orbit slip
    const normDist = Math.hypot((x - cx) / 185, (y - cy) / 102);
    const currentPointerAngle = Math.atan2((y - cy) / 102, (x - cx) / 185);
    let delta = currentPointerAngle - lastPointerAngleRef.current;

    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    if (Math.abs(normDist - 1) > 0.45) {
      // Slip slightly off orbit
      delta *= 0.65;
      const now = Date.now();
      if (now - slipCooldownRef.current > 2600) {
        slipCooldownRef.current = now;
        triggerInsult('Cursor drifted off orbital ring');
      }
    }

    lastPointerAngleRef.current = currentPointerAngle;
    updateDateFromAngle(angleRef.current + delta);
  };

  const handlePointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture was already released
    }
  };

  const handleSubmit = () => {
    if (meltdownStage !== 0) return;
    meltdownStartRef.current = performance.now();
    setMeltdownStage(1);
    setPanicLog('Calculating your age... Measuring revolutions Earth has completed since your arrival.');
  };

  const handleReset = () => {
    setMeltdownStage(0);
    setPanicLog('');
    setStats(null);
    trailsRef.current = [];
  };

  return (
    <div
      className={`max-w-xl mx-auto bg-white border border-[#9CA3AF] p-6 font-retro-mono transition-transform ${
        meltdownStage === 2 || meltdownStage === 3 ? 'animate-meltdown-shake' : ''
      }`}
    >
      <h2 className="text-lg font-bold text-neutral-900 mb-3 lowercase">
        select your date of birth
      </h2>

      <div className="bg-black border border-neutral-800 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={520}
          height={280}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto block cursor-grab active:cursor-grabbing touch-none"
        />
      </div>

      <p className="text-xs text-neutral-500 mt-2 text-center">
        Drag Earth clockwise/counter-clockwise around the Sun (1 revolution = 1 year).
      </p>

      <div className="mt-4 text-center">
        <div
          className={`text-xl font-bold tracking-tight ${
            meltdownStage === 2 || meltdownStage === 3 ? 'text-red-600 animate-pulse' : 'text-neutral-900'
          }`}
        >
          {formatDate(new Date(dobMs))}
        </div>

        {meltdownStage === 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-1.5 text-sm bg-neutral-200 hover:bg-neutral-300 border border-neutral-400 text-neutral-900 cursor-pointer"
            >
              submit
            </button>
            {/* TEMP DEV BYPASS — remove after completion */}
            <button
              type="button"
              onClick={() =>
                onComplete({
                  dob: formatDate(new Date(dobMs)),
                  stats: computeExactAgeStats(new Date(dobMs)),
                })
              }
              className="px-3 py-1.5 text-xs border border-dashed border-amber-500 bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer"
            >
              Temp Bypass Solar System →
            </button>
          </div>
        )}
      </div>

      {panicLog && (
        <div
          className={`mt-4 p-3 border text-xs leading-relaxed ${
            meltdownStage === 4
              ? 'bg-neutral-50 border-neutral-300 text-neutral-800'
              : 'bg-red-950 text-amber-300 border-red-700'
          }`}
        >
          {panicLog}
        </div>
      )}

      {meltdownStage === 4 && stats && (
        <div className="mt-4 border border-neutral-300 bg-[#F5F6F2] p-4 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-neutral-700">
            Cosmic Existence Audit
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2 border border-neutral-200">
              <div className="text-neutral-500">Exact Age</div>
              <div className="font-bold">
                {stats.years}y {stats.months}m {stats.days}d
              </div>
            </div>
            <div className="bg-white p-2 border border-neutral-200">
              <div className="text-neutral-500">Total Days Alive</div>
              <div className="font-bold">{stats.totalDays.toLocaleString()}</div>
            </div>
            <div className="bg-white p-2 border border-neutral-200">
              <div className="text-neutral-500">Approx. Hours Slept</div>
              <div className="font-bold">{stats.hoursSlept.toLocaleString()} hrs</div>
            </div>
            <div className="bg-white p-2 border border-neutral-200">
              <div className="text-neutral-500">Mondays Survived</div>
              <div className="font-bold">{stats.mondaysSurvived.toLocaleString()}</div>
            </div>
            <div className="col-span-2 bg-white p-2 border border-neutral-200">
              <div className="text-neutral-500">Earth Orbits Completed</div>
              <div className="font-bold">{stats.orbitsCompleted} revolutions</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => onComplete({ dob: formatDate(new Date(dobMs)), stats })}
              className="flex-1 py-2 px-3 bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 transition-colors"
            >
              Proceed to Phone Verification →
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="py-2 px-3 bg-white border border-neutral-400 text-neutral-800 text-xs hover:bg-neutral-100"
            >
              RECALCULATE MY EXISTENCE
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
