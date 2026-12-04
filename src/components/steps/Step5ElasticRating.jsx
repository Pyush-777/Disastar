import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

const RESET_ZERO_ROASTS = [
  'Reverse polarity! Dragging RIGHT resets your rating straight to 0 / 5. Drag LEFT to go up, genius.',
  'Wrong way! Our slider speaks backwards: moving right slams it back to 0 / 5.',
  'Back to 0 / 5! Pro tip: move your mouse LEFT if you actually want 5 / 5.',
  'Nice right-drag. Enjoy 0 / 5 again. Try dragging the OTHER direction.',
];

const UP_MILESTONE_ROASTS = {
  1: '1 / 5 — Barely conscious, yet you figured out reverse mouse. Keep dragging LEFT.',
  2: '2 / 5 — Look at that brain cell firing! Drag further LEFT.',
  3: '3 / 5 — Mediocrity achieved. Still not good enough for the hamster.',
  4: '4 / 5 — So close! Do NOT move your mouse right or it snaps back to 0.',
  5: '5 / 5 — Miraculous. Now check the box and hit Submit without slipping.',
};

export default function Step5ElasticRating({
  applicantData,
  errors,
  highestTier,
  startTime,
  onResetPortal,
  onContinueAfterRating,
  triggerInsult,
}) {
  const canvasRef = useRef(null);
  const checkboxRowRef = useRef(null);
  const submitBtnRef = useRef(null);

  // Starts at 0 / 5 (scale 0..5)
  const [rating, setRating] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const [submittedRating, setSubmittedRating] = useState(null);
  const [showDossier, setShowDossier] = useState(false);
  const [submitOffset, setSubmitOffset] = useState({ x: 0, y: 0, rot: 0 });
  const [checkOffset, setCheckOffset] = useState({ x: 0, y: 0, rot: 0 });
  const [resetFlash, setResetFlash] = useState(false);
  const [userNote, setUserNote] = useState('');

  const [ratingComment, setRatingComment] = useState({
    tone: 'neutral', // 'neutral' | 'increase' | 'resist'
    text: 'Rate your suffering from 0 to 5. (Hint: our slider hates normal mouse direction.)',
  });

  const physicsRef = useRef({
    dragging: false,
    leftX: 36,
    rightX: 424,
    anchorY: 44,
    knobX: 36, // starts at 0 / 5
    knobY: 44,
    vx: 0,
    vy: 0,
    lastClientX: 0,
    lastClientY: 0,
    lastRating: 0,
    resistStrength: 0,
    lastRoastAt: 0,
    roastIdx: 0,
    checkOffset: { x: 0, y: 0, rot: 0 },
    submitOffset: { x: 0, y: 0, rot: 0 },
  });

  const confirmedRef = useRef(confirmed);
  useEffect(() => {
    confirmedRef.current = confirmed;
  }, [confirmed]);

  // Map integer rating 0..5 <-> horizontal canvas coordinate
  const ratingForX = (x) => {
    const p = physicsRef.current;
    const ratio = (x - p.leftX) / (p.rightX - p.leftX);
    return Math.max(0, Math.min(5, Math.round(ratio * 5)));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const handlePhysicsAndDraw = (now) => {
      const p = physicsRef.current;
      const isElastic = confirmedRef.current;
      const timeSec = now * 0.001;

      if (!p.dragging) {
        p.vx *= 0.78;
        p.knobX = Math.max(p.leftX, Math.min(p.rightX, p.knobX + p.vx));
        p.resistStrength *= 0.86;

        if (!isElastic) {
          p.vy += (p.anchorY - p.knobY) * 0.28;
          p.vy *= 0.72;
          p.knobY += p.vy;

          // Relax pushed elements cleanly back to rest
          p.checkOffset.x *= 0.85;
          p.checkOffset.y *= 0.85;
          p.checkOffset.rot *= 0.85;
          p.submitOffset.x *= 0.85;
          p.submitOffset.y *= 0.85;
          p.submitOffset.rot *= 0.85;
          setCheckOffset({ ...p.checkOffset });
          setSubmitOffset({ ...p.submitOffset });
        } else {
          // Elastic cable sags downward under gravity
          const restY = p.anchorY + 52;
          p.vy += (restY - p.knobY) * 0.07 + 0.32;
          p.vy *= 0.86;
          p.knobY = Math.max(p.anchorY - 10, Math.min(148, p.knobY + p.vy));
        }
      }

      // Gently nudge checkbox row & submit button when elastic orb droops low
      if (isElastic) {
        const canvasRect = canvas.getBoundingClientRect();
        const knobScreenX = canvasRect.left + (p.knobX / canvas.width) * canvasRect.width;
        const knobScreenY = canvasRect.top + (p.knobY / canvas.height) * canvasRect.height;
        const knobRadius = 18;

        const collideElement = (el, offsetObj, setOffsetFn) => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const closestX = Math.max(rect.left, Math.min(knobScreenX, rect.right));
          const closestY = Math.max(rect.top, Math.min(knobScreenY, rect.bottom));
          const dx = closestX - knobScreenX;
          const dy = closestY - knobScreenY;
          const dist = Math.hypot(dx, dy);

          if (dist < knobRadius + 10) {
            const push = (knobRadius + 12 - dist) * 0.35;
            const nx = dist > 0.1 ? dx / dist : (Math.random() - 0.5);
            const ny = dist > 0.1 ? dy / dist : 1;
            offsetObj.x = Math.max(-44, Math.min(44, offsetObj.x + nx * push));
            offsetObj.y = Math.max(-6, Math.min(22, offsetObj.y + ny * push));
            offsetObj.rot = Math.max(
              -8,
              Math.min(8, (knobScreenX - (rect.left + rect.width / 2)) * -0.05)
            );
            setOffsetFn({ ...offsetObj });
          }
        };

        collideElement(checkboxRowRef.current, p.checkOffset, setCheckOffset);
        collideElement(submitBtnRef.current, p.submitOffset, setSubmitOffset);
      }

      const trembleAmp = p.resistStrength * 4;
      const orbDrawX = p.knobX + (trembleAmp > 0.1 ? Math.sin(timeSec * 52) * trembleAmp : 0);
      const orbDrawY = p.knobY + (trembleAmp > 0.1 ? Math.cos(timeSec * 47) * trembleAmp : 0);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw 0..5 scale ticks cleanly above the track
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let t = 0; t <= 5; t++) {
        const tx = p.leftX + (t / 5) * (p.rightX - p.leftX);
        ctx.fillStyle = t === p.lastRating ? '#1DA1F2' : '#64748B';
        ctx.fillText(String(t), tx, 16);

        ctx.beginPath();
        ctx.moveTo(tx, p.anchorY - 7);
        ctx.lineTo(tx, p.anchorY + 7);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Anchor pins
      [p.leftX, p.rightX].forEach((ax) => {
        ctx.beginPath();
        ctx.arc(ax, p.anchorY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#94A3B8';
        ctx.fill();
      });

      // Elastic parabolic curve passing through (orbDrawX, orbDrawY)
      const totalSpan = p.rightX - p.leftX;
      const uOrb = Math.max(0.02, Math.min(0.98, (orbDrawX - p.leftX) / totalSpan));
      const samples = 48;
      const curvePts = [];
      const waveAmp = p.resistStrength * 6;

      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        let x;
        let yBase;
        if (u <= uOrb) {
          const s = u / uOrb;
          x = p.leftX + s * (orbDrawX - p.leftX);
          const parabola = 2 * s - s * s;
          yBase = p.anchorY + (orbDrawY - p.anchorY) * parabola;
        } else {
          const s = (u - uOrb) / (1 - uOrb);
          x = orbDrawX + s * (p.rightX - orbDrawX);
          const parabola = 1 - s * s;
          yBase = p.anchorY + (orbDrawY - p.anchorY) * parabola;
        }
        const ripple = waveAmp * Math.sin(u * Math.PI * 5 + timeSec * 22) * Math.sin(u * Math.PI);
        curvePts.push({ x, y: yBase + ripple });
      }

      const drawCurvePath = (yOff = 0) => {
        ctx.beginPath();
        curvePts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y + yOff);
          else ctx.lineTo(pt.x, pt.y + yOff);
        });
      };

      // Shadow
      drawCurvePath(3);
      ctx.strokeStyle = p.resistStrength > 0.2 ? 'rgba(239,68,68,0.22)' : 'rgba(29,161,242,0.18)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Main track / cable
      const cableGrad = ctx.createLinearGradient(p.leftX, 0, p.rightX, 0);
      if (p.resistStrength > 0.3) {
        cableGrad.addColorStop(0, '#EF4444');
        cableGrad.addColorStop(uOrb, '#F97316');
        cableGrad.addColorStop(1, '#3B82F6');
      } else if (isElastic || Math.abs(orbDrawY - p.anchorY) > 3) {
        cableGrad.addColorStop(0, '#38BDF8');
        cableGrad.addColorStop(uOrb, '#1DA1F2');
        cableGrad.addColorStop(1, '#60A5FA');
      } else {
        cableGrad.addColorStop(0, '#1DA1F2');
        cableGrad.addColorStop(uOrb, '#1DA1F2');
        cableGrad.addColorStop(Math.min(1, uOrb + 0.001), '#CBD5E1');
        cableGrad.addColorStop(1, '#CBD5E1');
      }

      drawCurvePath(0);
      ctx.strokeStyle = cableGrad;
      ctx.lineWidth = 4.5;
      ctx.stroke();

      // Orb
      ctx.save();
      ctx.shadowColor = p.resistStrength > 0.3 ? 'rgba(239,68,68,0.45)' : 'rgba(29,161,242,0.35)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;

      const orbGrad = ctx.createRadialGradient(
        orbDrawX - 4,
        orbDrawY - 4,
        2,
        orbDrawX,
        orbDrawY,
        14
      );
      if (p.resistStrength > 0.3) {
        orbGrad.addColorStop(0, '#FCA5A5');
        orbGrad.addColorStop(0.55, '#EF4444');
        orbGrad.addColorStop(1, '#991B1B');
      } else {
        orbGrad.addColorStop(0, '#7DD3FC');
        orbGrad.addColorStop(0.55, '#1DA1F2');
        orbGrad.addColorStop(1, '#0369A1');
      }

      ctx.beginPath();
      ctx.arc(orbDrawX, orbDrawY, 13.5, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      rafId = requestAnimationFrame(handlePhysicsAndDraw);
    };

    rafId = requestAnimationFrame(handlePhysicsAndDraw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const toCanvasPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
      scaleX: canvas.width / rect.width,
      scaleY: canvas.height / rect.height,
    };
  };

  const triggerZeroReset = (reasonText) => {
    const p = physicsRef.current;
    p.knobX = p.leftX;
    p.lastRating = 0;
    p.resistStrength = 1;
    setRating(0);
    setResetFlash(true);
    setTimeout(() => setResetFlash(false), 380);

    const now = Date.now();
    if (now - p.lastRoastAt > 900) {
      p.lastRoastAt = now;
      const msg = reasonText || RESET_ZERO_ROASTS[p.roastIdx % RESET_ZERO_ROASTS.length];
      p.roastIdx += 1;
      setRatingComment({ tone: 'resist', text: msg });
      triggerInsult('Reverse mouse reset rating to 0', { countError: true });
    }
  };

  const handlePointerDown = (e) => {
    const p = physicsRef.current;
    const pt = toCanvasPoint(e);

    // Grab the orb directly
    if (Math.hypot(pt.x - p.knobX, pt.y - p.knobY) <= 32) {
      p.dragging = true;
      p.lastClientX = e.clientX;
      p.lastClientY = e.clientY;
      canvasRef.current.setPointerCapture(e.pointerId);
      return;
    }

    // Clicking elsewhere on track resets to 0 (no teleporting!)
    if (Math.abs(pt.y - p.anchorY) <= 28) {
      triggerZeroReset('No teleporting! Grab the orb and drag it. (Hint: forward is backward.)');
    }
  };

  const handlePointerMove = (e) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const pt = toCanvasPoint(e);

    const dxScreen = e.clientX - p.lastClientX;
    const dyScreen = e.clientY - p.lastClientY;
    p.lastClientX = e.clientX;
    p.lastClientY = e.clientY;

    const dxCanvas = dxScreen * pt.scaleX;
    const dyCanvas = dyScreen * pt.scaleY;

    // REVERSE MOUSE DIRECTION:
    // Moving mouse RIGHT (dxCanvas > 0) resets rating to 0 / 5!
    // Moving mouse LEFT (dxCanvas < 0) slides the orb RIGHT toward 5 / 5!
    if (dxCanvas > 4) {
      triggerZeroReset();
    } else if (dxCanvas < 0) {
      p.knobX = Math.max(p.leftX, Math.min(p.rightX, p.knobX - dxCanvas));
      p.resistStrength = Math.max(0, p.resistStrength - 0.15);

      const nextRating = ratingForX(p.knobX);
      if (nextRating !== p.lastRating) {
        p.lastRating = nextRating;
        setRating(nextRating);
        if (UP_MILESTONE_ROASTS[nextRating]) {
          setRatingComment({
            tone: nextRating === 5 ? 'increase' : 'neutral',
            text: UP_MILESTONE_ROASTS[nextRating],
          });
        }
        if (nextRating > 0) {
          audioEngine.playMortarSpark(true);
        }
      }
    }

    // Vertical elastic stretch when confirmed
    if (confirmedRef.current) {
      p.knobY = Math.max(p.anchorY - 10, Math.min(150, p.knobY + dyCanvas));
    } else {
      p.knobY = p.anchorY;
    }
  };

  const handlePointerUp = (e) => {
    physicsRef.current.dragging = false;
    try {
      canvasRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleAttemptSubmit = () => {
    if (!confirmed) {
      setRatingComment({
        tone: 'resist',
        text: 'Check the confirmation box first, coward.',
      });
      triggerInsult('Attempted submit without checking confirmation box');
      return;
    }

    if (rating < 5) {
      triggerInsult(`Attempted low rating (${rating}/5)`, {
        forcedLineId: Math.random() < 0.5 ? 22 : 1,
      });
      setRatingComment({
        tone: 'resist',
        text: `Submit ${rating} / 5? Denied. Drag your mouse LEFT to reach 5 / 5.`,
      });
      const dodgeX = submitOffset.x > 0 ? -56 : 56;
      const next = { x: dodgeX, y: (Math.random() - 0.5) * 14, rot: (Math.random() - 0.5) * 10 };
      physicsRef.current.submitOffset = next;
      setSubmitOffset(next);
      return;
    }

    setSubmittedRating(rating);
    setShowDossier(true);
    setRatingComment({
      tone: 'increase',
      text: '5 / 5 officially recorded! Totally voluntary and unbiased.',
    });
    audioEngine.playMortarSpark(true);
  };

  const handleTryAgain = () => {
    setSubmittedRating(null);
    setConfirmed(false);
    setRating(0);
    physicsRef.current.knobX = physicsRef.current.leftX;
    physicsRef.current.knobY = physicsRef.current.anchorY;
    physicsRef.current.lastRating = 0;
    setCheckOffset({ x: 0, y: 0, rot: 0 });
    setSubmitOffset({ x: 0, y: 0, rot: 0 });
    physicsRef.current.checkOffset = { x: 0, y: 0, rot: 0 };
    physicsRef.current.submitOffset = { x: 0, y: 0, rot: 0 };
    setRatingComment({
      tone: 'neutral',
      text: 'Reset back to 0 / 5. Because suffering is a circle.',
    });
  };

  const elapsedSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));
  const hamsterIqVerdict =
    errors === 0
      ? 'Suspiciously Competent (Are you actually a bot?)'
      : errors <= 5
      ? 'Mildly Coordinated Mammal'
      : errors <= 14
      ? 'Certified Wheel Runner'
      : 'Peak r/badUIbattles Research Subject';

  return (
    <div className="max-w-lg mx-auto bg-white border-4 border-black rounded-2xl shadow-[8px_8px_0_#000] p-6 sm:p-7 overflow-visible">
      <div className="flex items-center justify-between gap-2 pb-3 border-b-2 border-neutral-200">
        <div>
          <span className="inline-block px-2 py-0.5 rounded bg-black text-amber-300 text-[10px] font-mono font-bold uppercase tracking-widest">
            STAGE 06 / 07 — FINAL SURVEY
          </span>
          <h2 className="text-lg font-extrabold text-neutral-900 mt-1">
            Rate Your Experience
          </h2>
        </div>

        <span
          className={`text-lg font-mono font-black px-3 py-1 rounded-lg border-2 transition-colors ${
            resetFlash
              ? 'bg-red-600 text-white border-black animate-micro-shake'
              : rating === 5
              ? 'bg-emerald-100 text-emerald-800 border-emerald-500'
              : 'bg-neutral-100 text-neutral-900 border-neutral-300'
          }`}
        >
          {rating} / 5
        </span>
      </div>

      {/* Instant Sarcastic Rating Feedback Banner */}
      <div
        className={`mt-3 px-3 py-2 rounded-lg border-2 text-xs font-bold transition-colors ${
          ratingComment.tone === 'resist'
            ? 'bg-red-50 border-red-400 text-red-700'
            : ratingComment.tone === 'increase'
            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
            : 'bg-amber-50 border-amber-300 text-neutral-800'
        }`}
      >
        {ratingComment.text}
      </div>

      {/* Dedicated Canvas Area (No Overlapping Negative Margins) */}
      <div className="mt-2 rounded-xl bg-neutral-50 border border-neutral-200 p-2">
        <canvas
          ref={canvasRef}
          width={460}
          height={165}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto block cursor-grab active:cursor-grabbing touch-none"
        />
        <p className="text-[11px] font-mono text-center text-neutral-500 pb-1">
          Inverted Axis Active: Dragging RIGHT resets to 0. Grab the blue orb.
        </p>
      </div>

      {/* Cleanly Stacked Controls Below Canvas */}
      <div className="mt-4 space-y-3 relative z-10">
        <label
          ref={checkboxRowRef}
          style={{
            transform: `translate(${checkOffset.x}px, ${checkOffset.y}px) rotate(${checkOffset.rot}deg)`,
          }}
          className="flex items-start gap-2.5 text-xs text-neutral-800 cursor-pointer select-none transition-transform duration-75 bg-neutral-50 p-2.5 rounded-lg border border-neutral-200"
        >
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => {
              const checked = e.target.checked;
              setConfirmed(checked);
              if (checked) {
                setRatingComment({
                  tone: 'neutral',
                  text: 'Structural rigidity disabled. Gravity is now active—good luck.',
                });
                audioEngine.playHamsterSqueak();
              }
            }}
            className="mt-0.5 rounded border-neutral-400 text-[#1DA1F2] focus:ring-[#1DA1F2]"
          />
          <span>I confirm the rating is correct and cannot be changed once submitted</span>
        </label>

        <div>
          <input
            type="text"
            value={userNote}
            onChange={(e) => setUserNote(e.target.value)}
            placeholder={
              rating >= 5
                ? 'Leave a glowing 5-star compliment (optional)...'
                : 'Add survey comment (reach 5 / 5 to submit)...'
            }
            className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#1DA1F2]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            ref={submitBtnRef}
            type="button"
            onClick={handleAttemptSubmit}
            style={{
              transform: `translate(${submitOffset.x}px, ${submitOffset.y}px) rotate(${submitOffset.rot}deg)`,
            }}
            className="px-5 py-2 text-sm font-bold rounded-lg border-2 border-black bg-yellow-300 hover:bg-yellow-200 text-black shadow-[2px_2px_0_#000] transition-transform duration-100"
          >
            Submit
          </button>

          {/* TEMP DEV BYPASS — remove after completion */}
          {onContinueAfterRating && (
            <button
              type="button"
              onClick={onContinueAfterRating}
              className="px-3 py-1.5 text-xs font-mono font-bold border-2 border-dashed border-amber-500 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded cursor-pointer"
            >
              Temp Skip Rating →
            </button>
          )}

          {submittedRating !== null && (
            <button
              type="button"
              onClick={handleTryAgain}
              className="text-xs font-mono text-[#1DA1F2] underline font-semibold"
            >
              Rating submitted: {submittedRating} (*´∀`)~♥ — Click to try again
            </button>
          )}
        </div>
      </div>

      {showDossier && (
        <div className="mt-7 pt-5 border-t-2 border-dashed border-neutral-300 space-y-4">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-600">
              Verification Complete
            </span>
            <h3 className="text-lg font-extrabold text-neutral-900">
              Final Hamster Psychological Evaluation Dossier
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#F5F6F2] p-4 rounded-xl border-2 border-neutral-300">
            <div>
              <div className="text-neutral-500">Applicant</div>
              <div className="font-semibold text-neutral-900">{applicantData.name || 'Anonymous'}</div>
            </div>
            <div>
              <div className="text-neutral-500">Email</div>
              <div className="font-semibold text-neutral-900 truncate">
                {applicantData.email || 'None survived'}
              </div>
            </div>
            <div>
              <div className="text-neutral-500">Date of Birth</div>
              <div className="font-semibold text-neutral-900">{applicantData.dob || 'Verified'}</div>
            </div>
            <div>
              <div className="text-neutral-500">Registered Phone</div>
              <div className="font-semibold text-neutral-900">{applicantData.phone || 'Verified'}</div>
            </div>
            <div>
              <div className="text-neutral-500">Time Wasted</div>
              <div className="font-semibold text-neutral-900">{elapsedSeconds} seconds</div>
            </div>
            <div>
              <div className="text-neutral-500">Total Insults Endured</div>
              <div className="font-semibold text-red-600">{errors}</div>
            </div>
            <div>
              <div className="text-neutral-500">Highest Sarcasm Level</div>
              <div className="font-semibold text-neutral-900">Level {highestTier} / 6</div>
            </div>
            <div>
              <div className="text-neutral-500">Final Rating</div>
              <div className="font-bold text-emerald-700">{submittedRating} / 5 (Totally Fair)</div>
            </div>
            {userNote.trim() && (
              <div className="col-span-2 pt-1 border-t border-neutral-200">
                <div className="text-neutral-500">Submitted Survey Comment</div>
                <div className="italic text-neutral-800">&ldquo;{userNote.trim()}&rdquo;</div>
              </div>
            )}
            <div className="col-span-2 pt-1 border-t border-neutral-200">
              <div className="text-neutral-500">Final Hamster IQ Verdict</div>
              <div className="font-bold text-neutral-900">{hamsterIqVerdict}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {onContinueAfterRating && (
              <button
                type="button"
                onClick={onContinueAfterRating}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#ffe600] hover:bg-yellow-300 text-black text-sm font-extrabold border-2 border-black shadow-[3px_3px_0_#000] transition-colors cursor-pointer"
              >
                Proceed to Stage 7: Final Details Form →
              </button>
            )}
            <button
              type="button"
              onClick={onResetPortal}
              className="py-2.5 px-4 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Exit &amp; Reset Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
