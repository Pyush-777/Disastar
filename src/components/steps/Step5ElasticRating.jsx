import React, { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../../utils/audioEngine';

/**
 * Comments displayed inside the Step 5 Survey card when the user
 * tries to increase the rating OR attempts to decrease a locked rating.
 */
const INCREASE_COMMENTS = {
  4: [
    'Upgraded to 4 / 5 — Oh, look at you discovering basic generosity. One more notch.',
    '4 / 5 locked! Almost grew a heart there, buddy. Keep dragging right.',
  ],
  5: [
    'Upgraded to 5 / 5 — Finally, some damn respect. The hamster approves.',
    '5 / 5 locked! Wise choice. Your psychological dossier just got 10% nicer.',
  ],
};

const DECREASE_RESIST_COMMENTS = [
  'Nice try — ratings here are strictly non-refundable. It will NOT go down.',
  'Stop pulling left! You are bending the 3D hyperbola and hurting the rope’s feelings.',
  'Error 403: Emotional vulnerability detected. Decreasing your rating is illegal.',
  'Keep yanking left and this parabola might snap—still locked, though.',
  'Gravity pulls down, your cursor pulls left, yet the rating stubbornly refuses to drop.',
];

export default function Step5ElasticRating({
  applicantData,
  errors,
  highestTier,
  startTime,
  onResetPortal,
  triggerInsult,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const checkboxRowRef = useRef(null);
  const submitBtnRef = useRef(null);

  // Initial fixed rating starts at 3/5 and can only ratchet UP (3 -> 4 -> 5), never down.
  const [rating, setRating] = useState(3);
  const [confirmed, setConfirmed] = useState(false);
  const [submittedRating, setSubmittedRating] = useState(null);
  const [showDossier, setShowDossier] = useState(false);
  const [submitOffset, setSubmitOffset] = useState({ x: 0, y: 0, rot: 0 });
  const [checkOffset, setCheckOffset] = useState({ x: 0, y: 0, rot: 0 });

  // Live survey feedback comment & vulnerability state when user tries to lower rating
  const [ratingComment, setRatingComment] = useState({
    tone: 'neutral', // 'neutral' | 'increase' | 'resist'
    text: 'Drag right to increase your rating. Warning: once raised, ratings cannot be decreased.',
  });
  const [isResistingDecrease, setIsResistingDecrease] = useState(false);
  const [userNote, setUserNote] = useState('');

  const physicsRef = useRef({
    dragging: false,
    // Anchor positions inside 460x240 canvas
    leftX: 30,
    rightX: 430,
    anchorY: 44,
    // Current visual orb coordinates (can stretch left/down under cursor tension)
    knobX: 230, // starts at 3/5
    knobY: 44,
    vx: 0,
    vy: 0,
    // Non-decreasing ratchet floor: rating & X floor never drop once set
    lockedRating: 3,
    lockedX: 230,
    // Resistance / vulnerability metrics when user tries to drag left of lockedX
    resistStrength: 0, // 0..1
    lastResistInsultAt: 0,
    resistCommentIdx: 0,
    checkOffset: { x: 0, y: 0, rot: 0 },
    submitOffset: { x: 0, y: 0, rot: 0 },
  });

  const confirmedRef = useRef(confirmed);
  useEffect(() => {
    confirmedRef.current = confirmed;
  }, [confirmed]);

  // Helper: map integer rating 1..5 <-> horizontal canvas coordinate
  const xForRating = (r) => {
    const p = physicsRef.current;
    return p.leftX + ((r - 1) / 4) * (p.rightX - p.leftX);
  };

  const ratingForX = (x) => {
    const p = physicsRef.current;
    const ratio = (x - p.leftX) / (p.rightX - p.leftX);
    return Math.max(1, Math.min(5, Math.round(ratio * 4) + 1));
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
        // Horizontal ratchet spring: ALWAYS snaps back to at least lockedX (never stays left of it)
        if (p.knobX < p.lockedX) {
          p.vx += (p.lockedX - p.knobX) * 0.22;
        }
        p.vx *= 0.78;
        p.knobX = Math.max(p.leftX, Math.min(p.rightX, p.knobX + p.vx));

        // Decay vulnerability tension when released
        p.resistStrength *= 0.85;
        if (p.resistStrength < 0.03) {
          p.resistStrength = 0;
          setIsResistingDecrease(false);
        }

        if (!isElastic) {
          // Rigid track restores vertical position to anchorY
          p.vy += (p.anchorY - p.knobY) * 0.28;
          p.vy *= 0.72;
          p.knobY += p.vy;

          // Relax pushed DOM elements back toward rest
          p.checkOffset.x *= 0.85;
          p.checkOffset.y *= 0.85;
          p.checkOffset.rot *= 0.85;
          p.submitOffset.x *= 0.85;
          p.submitOffset.y *= 0.85;
          p.submitOffset.rot *= 0.85;
          setCheckOffset({ ...p.checkOffset });
          setSubmitOffset({ ...p.submitOffset });
        } else {
          // Elastic spring + pure vertical gravity droop (never pulls knobX leftward!)
          const restY = p.anchorY + 56;
          p.vy += (restY - p.knobY) * 0.065 + 0.36;
          p.vy *= 0.88;
          p.knobY = Math.max(p.anchorY - 12, Math.min(218, p.knobY + p.vy));
        }
      }

      // Physical collision with confirmation checkbox row & submit button inside card
      if (isElastic || p.resistStrength > 0.1) {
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

          if (dist < knobRadius + 8) {
            const push = (knobRadius + 10 - dist) * 0.42;
            const nx = dist > 0.1 ? dx / dist : (Math.random() - 0.5);
            const ny = dist > 0.1 ? dy / dist : 1;
            // Clamp offsets so elements stay visibly inside the white card
            offsetObj.x = Math.max(-75, Math.min(75, offsetObj.x + nx * push));
            offsetObj.y = Math.max(-28, Math.min(48, offsetObj.y + ny * push));
            offsetObj.rot = Math.max(-18, Math.min(18, (knobScreenX - (rect.left + rect.width / 2)) * -0.07));
            setOffsetFn({ ...offsetObj });
          }
        };

        collideElement(checkboxRowRef.current, p.checkOffset, setCheckOffset);
        collideElement(submitBtnRef.current, p.submitOffset, setSubmitOffset);
      }

      // Compute orb display position (adds nervous tremble when resisting decrease!)
      const trembleAmp = p.resistStrength * 4.5;
      const orbDrawX = p.knobX + (trembleAmp > 0.1 ? Math.sin(timeSec * 52) * trembleAmp : 0);
      const orbDrawY = p.knobY + (trembleAmp > 0.1 ? Math.cos(timeSec * 47) * trembleAmp : 0);

      // Draw 3D parabolic / hyperbolic elastic curve passing directly through (orbDrawX, orbDrawY)
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw subtle locked-rating notch marker on the track so the floor is visible
      const lockMarkerX = p.lockedX;
      ctx.save();
      ctx.strokeStyle = 'rgba(29, 161, 242, 0.25)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(lockMarkerX, p.anchorY - 12);
      ctx.lineTo(lockMarkerX, p.anchorY + 14);
      ctx.stroke();
      ctx.restore();

      // Anchor pins with subtle 3D rim
      [p.leftX, p.rightX].forEach((ax) => {
        ctx.beginPath();
        ctx.arc(ax, p.anchorY, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#9CA3AF';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ax - 1, p.anchorY - 1, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#E5E7EB';
        ctx.fill();
      });

      // Sample 48 points along a continuous piecewise parabolic/hyperbolic curve passing through (orbDrawX, orbDrawY)
      const totalSpan = p.rightX - p.leftX;
      const uOrb = Math.max(0.05, Math.min(0.95, (orbDrawX - p.leftX) / totalSpan));
      const samples = 52;
      const curvePts = [];
      const waveAmp = p.resistStrength * 7.5; // hyperbolic stress ripple when pulling left

      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        let x;
        let yBase;
        if (u <= uOrb) {
          const s = u / uOrb; // 0 -> 1
          x = p.leftX + s * (orbDrawX - p.leftX);
          // Smooth concave parabola peaking at orb (dy/ds = 0 at s=1)
          const parabola = 2 * s - s * s;
          yBase = p.anchorY + (orbDrawY - p.anchorY) * parabola;
        } else {
          const s = (u - uOrb) / (1 - uOrb); // 0 -> 1
          x = orbDrawX + s * (p.rightX - orbDrawX);
          // Smooth symmetric parabola rising from orb (dy/ds = 0 at s=0)
          const parabola = 1 - s * s;
          yBase = p.anchorY + (orbDrawY - p.anchorY) * parabola;
        }

        // Hyperbolic/3D sag ripple during vulnerable decrease resistance
        const ripple = waveAmp * Math.sin(u * Math.PI * 5 + timeSec * 22) * Math.sin(u * Math.PI);
        curvePts.push({ x, y: yBase + ripple });
      }

      const drawCurvePath = (yOffset = 0) => {
        ctx.beginPath();
        curvePts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y + yOffset);
          else ctx.lineTo(pt.x, pt.y + yOffset);
        });
      };

      // Pass 1: 3D depth drop-shadow beneath the cable
      drawCurvePath(4);
      ctx.strokeStyle = p.resistStrength > 0.2 ? 'rgba(239, 68, 68, 0.22)' : 'rgba(29, 161, 242, 0.18)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Pass 2: Main cable body (shifts blue -> amber -> red when resisting rating decrease)
      const cableGrad = ctx.createLinearGradient(p.leftX, 0, p.rightX, 0);
      if (p.resistStrength > 0.35) {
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

      // Pass 3: 3D specular highlight along top edge of cable
      drawCurvePath(-1.2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 3D Shaded Circular Orb (#1DA1F2, shifts orange-red when defending locked rating)
      ctx.save();
      ctx.shadowColor = p.resistStrength > 0.35 ? 'rgba(239, 68, 68, 0.45)' : 'rgba(29, 161, 242, 0.35)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;

      const orbGrad = ctx.createRadialGradient(
        orbDrawX - 4,
        orbDrawY - 4,
        2,
        orbDrawX,
        orbDrawY,
        14
      );
      if (p.resistStrength > 0.35) {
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

      // Subtle lock glyph inside orb when resisting reduction
      if (p.resistStrength > 0.25) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', orbDrawX, orbDrawY + 0.5);
      }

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
    };
  };

  /**
   * Handles both upward rating increases (ratcheting lockedRating up + adding praise/sarcasm comments)
   * and downward decrease attempts (blocking rating drop while bending the 3D curve & triggering vulnerable resistance).
   */
  const applyCursorInteraction = (pt) => {
    const p = physicsRef.current;
    const clampedX = Math.max(p.leftX, Math.min(p.rightX, pt.x));
    const candidateRating = ratingForX(clampedX);

    if (candidateRating > p.lockedRating) {
      // INCREASE: Allow rating to move up and ratchet the lock floor forward
      p.lockedRating = candidateRating;
      p.lockedX = xForRating(candidateRating);
      p.knobX = clampedX;
      p.resistStrength = 0;
      setIsResistingDecrease(false);
      setRating(candidateRating);

      const pool = INCREASE_COMMENTS[candidateRating];
      if (pool) {
        const msg = pool[Math.floor(Math.random() * pool.length)];
        setRatingComment({ tone: 'increase', text: msg });
      }
      audioEngine.playMortarSpark(true);
    } else if (clampedX < p.lockedX - 8) {
      // DECREASE ATTEMPTED: Refuse to lower rating!
      // Bend the 3D parabola/hyperbola with elastic pull-back + trigger vulnerable tension feedback.
      const pullDelta = p.lockedX - clampedX;
      const pullRatio = Math.min(1, pullDelta / Math.max(40, p.lockedX - p.leftX));

      // Allow partial elastic stretch leftward + force downward hyperbolic curve droop
      p.knobX = Math.max(p.leftX, p.lockedX - pullDelta * 0.42);
      const forcedHyperbolicDrop = p.anchorY + 38 + pullRatio * 95;
      p.knobY = Math.min(216, Math.max(pt.y, forcedHyperbolicDrop));
      p.resistStrength = Math.max(0.25, pullRatio);
      setIsResistingDecrease(true);

      // Strictly keep rating locked at lockedRating (NEVER decrease)
      setRating(p.lockedRating);

      const now = Date.now();
      if (now - p.lastResistInsultAt > 1700) {
        p.lastResistInsultAt = now;
        const idx = p.resistCommentIdx % DECREASE_RESIST_COMMENTS.length;
        p.resistCommentIdx += 1;
        setRatingComment({
          tone: 'resist',
          text: DECREASE_RESIST_COMMENTS[idx],
        });
        triggerInsult(`Tried to decrease locked rating (${p.lockedRating}/5)`, {
          countError: false,
        });
      }
      return;
    } else {
      // Moving slightly within current locked rating zone
      p.knobX = Math.max(p.lockedX - 6, clampedX);
      p.resistStrength = 0;
      setIsResistingDecrease(false);
    }

    // Vertical displacement: elastic droop when confirmed, subtle 3D flex even before confirm
    if (confirmedRef.current) {
      p.knobY = Math.max(p.anchorY - 12, Math.min(218, pt.y));
    } else {
      p.knobY = p.anchorY + Math.max(-8, Math.min(34, (pt.y - p.anchorY) * 0.35));
    }
  };

  const handlePointerDown = (e) => {
    const p = physicsRef.current;
    const pt = toCanvasPoint(e);
    if (Math.hypot(pt.x - p.knobX, pt.y - p.knobY) <= 32 || Math.abs(pt.y - p.anchorY) <= 24) {
      p.dragging = true;
      canvasRef.current.setPointerCapture(e.pointerId);
      applyCursorInteraction(pt);
    }
  };

  const handlePointerMove = (e) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const pt = toCanvasPoint(e);
    applyCursorInteraction(pt);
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
        text: `Nice try submitting ${rating} / 5. Drag that orb right to 5 / 5 — it's non-negotiable.`,
      });
      // Dodge sideways inside card bounds
      const dodgeX = submitOffset.x > 0 ? -70 : 70;
      const next = { x: dodgeX, y: (Math.random() - 0.5) * 20, rot: (Math.random() - 0.5) * 14 };
      physicsRef.current.submitOffset = next;
      setSubmitOffset(next);
      return;
    }

    setSubmittedRating(rating);
    setShowDossier(true);
    setRatingComment({
      tone: 'increase',
      text: '5 / 5 officially recorded. Totally voluntary and unbiased!',
    });
    audioEngine.playMortarSpark(true);
  };

  const handleTryAgain = () => {
    // Even on "try again", keep the non-decreasing floor or reset confirmation cleanly
    setSubmittedRating(null);
    setConfirmed(false);
    setCheckOffset({ x: 0, y: 0, rot: 0 });
    setSubmitOffset({ x: 0, y: 0, rot: 0 });
    physicsRef.current.checkOffset = { x: 0, y: 0, rot: 0 };
    physicsRef.current.submitOffset = { x: 0, y: 0, rot: 0 };
    setRatingComment({
      tone: 'neutral',
      text: `Checkbox reset. Your ${physicsRef.current.lockedRating} / 5 rating remains locked in.`,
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
    <div
      ref={containerRef}
      className="max-w-lg mx-auto bg-white border border-neutral-200 rounded-xl shadow-sm p-6 sm:p-8 overflow-hidden"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-base font-medium text-neutral-800">Rating</span>
        <span
          className={`text-base font-mono font-semibold inline-flex items-center gap-1.5 transition-colors ${
            isResistingDecrease ? 'text-red-600 animate-micro-shake' : 'text-neutral-900'
          }`}
        >
          {isResistingDecrease && <span className="text-xs">🔒</span>}
          {rating} / 5
        </span>
      </div>

      {/* Live Rating Feedback Comment Banner */}
      <div
        className={`mb-2 px-3 py-2 rounded-md border text-xs font-medium transition-colors ${
          ratingComment.tone === 'resist'
            ? 'bg-red-50 border-red-200 text-red-700'
            : ratingComment.tone === 'increase'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-neutral-50 border-neutral-200 text-neutral-600'
        }`}
      >
        {ratingComment.text}
      </div>

      {/* 3D Parabolic/Hyperbolic Elastic Rope & Slider Canvas */}
      <div className="relative -mx-2">
        <canvas
          ref={canvasRef}
          width={460}
          height={230}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto block cursor-grab active:cursor-grabbing touch-none"
        />
      </div>

      {/* Confirmation Checkbox, Optional Comment & Submit Button */}
      <div className="space-y-3 -mt-20 relative z-10">
        <label
          ref={checkboxRowRef}
          style={{
            transform: `translate(${checkOffset.x}px, ${checkOffset.y}px) rotate(${checkOffset.rot}deg)`,
          }}
          className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer select-none transition-transform duration-75 bg-white/90 p-2 rounded border border-neutral-100"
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

        {/* Optional user comment box unlocked as rating increases */}
        <div>
          <input
            type="text"
            value={userNote}
            onChange={(e) => setUserNote(e.target.value)}
            placeholder={
              rating >= 5
                ? 'Leave a glowing 5-star compliment (optional)...'
                : 'Add survey comment (increase rating to 5/5 to submit)...'
            }
            className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-md bg-neutral-50 focus:bg-white focus:outline-none focus:border-[#1DA1F2]"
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
            className="px-5 py-2 text-sm font-medium rounded border border-neutral-300 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 transition-transform duration-100"
          >
            Submit
          </button>

          {submittedRating !== null && (
            <button
              type="button"
              onClick={handleTryAgain}
              className="text-xs font-mono text-[#1DA1F2] underline"
            >
              Rating submitted: {submittedRating} (*´∀`)~♥ — Click to try again
            </button>
          )}
        </div>
      </div>

      {showDossier && (
        <div className="mt-8 pt-6 border-t border-neutral-200 space-y-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-emerald-600">
              Verification Complete
            </span>
            <h3 className="text-lg font-semibold text-neutral-900">
              Final Hamster Psychological Evaluation Dossier
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs bg-[#F5F6F2] p-4 rounded-lg border border-neutral-200">
            <div>
              <div className="text-neutral-500">Applicant</div>
              <div className="font-semibold text-neutral-900">{applicantData.name || 'Anonymous'}</div>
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
            {userNote.trim() && (
              <div className="col-span-2 pt-1 border-t border-neutral-200">
                <div className="text-neutral-500">Submitted Survey Comment</div>
                <div className="italic text-neutral-800">"{userNote.trim()}"</div>
              </div>
            )}
            <div className="col-span-2 pt-1 border-t border-neutral-200">
              <div className="text-neutral-500">Final Hamster IQ Verdict</div>
              <div className="font-bold text-neutral-900">{hamsterIqVerdict}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onResetPortal}
            className="w-full py-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-medium transition-colors"
          >
            Exit &amp; Reset Portal
          </button>
        </div>
      )}
    </div>
  );
}
