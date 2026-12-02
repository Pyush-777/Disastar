import React, { useEffect, useRef, useState } from 'react';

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

  const [rating, setRating] = useState(3);
  const [confirmed, setConfirmed] = useState(false);
  const [submittedRating, setSubmittedRating] = useState(null);
  const [showDossier, setShowDossier] = useState(false);
  const [submitOffset, setSubmitOffset] = useState({ x: 0, y: 0, rot: 0 });
  const [checkOffset, setCheckOffset] = useState({ x: 0, y: 0, rot: 0 });

  const physicsRef = useRef({
    dragging: false,
    // Anchor positions inside 460x260 canvas
    leftX: 30,
    rightX: 430,
    anchorY: 42,
    knobX: 230, // starts at 3/5
    knobY: 42,
    vx: 0,
    vy: 0,
    checkOffset: { x: 0, y: 0, rot: 0 },
    submitOffset: { x: 0, y: 0, rot: 0 },
  });

  const confirmedRef = useRef(confirmed);
  useEffect(() => {
    confirmedRef.current = confirmed;
  }, [confirmed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const handlePhysicsAndDraw = () => {
      const p = physicsRef.current;
      const isElastic = confirmedRef.current;

      if (!isElastic) {
        p.knobY += (p.anchorY - p.knobY) * 0.25;
        p.vx = 0;
        p.vy = 0;
        // Relax pushed elements back
        p.checkOffset.x *= 0.85;
        p.checkOffset.y *= 0.85;
        p.checkOffset.rot *= 0.85;
        p.submitOffset.x *= 0.85;
        p.submitOffset.y *= 0.85;
        p.submitOffset.rot *= 0.85;
      } else {
        // Elastic spring + gravity simulation when not held
        if (!p.dragging) {
          const restY = p.anchorY + 54; // natural droop under gravity
          const springK = 0.06;
          p.vy += (restY - p.knobY) * springK + 0.35; // gravity pull
          p.vx *= 0.88;
          p.vy *= 0.88;
          p.knobX = Math.max(p.leftX, Math.min(p.rightX, p.knobX + p.vx));
          p.knobY = Math.max(p.anchorY - 10, Math.min(238, p.knobY + p.vy));
        }

        // Physical collision with checkbox text row & submit button below canvas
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
            const push = (knobRadius + 10 - dist) * 0.45;
            const nx = dist > 0.1 ? dx / dist : (Math.random() - 0.5);
            const ny = dist > 0.1 ? dy / dist : 1;
            offsetObj.x = Math.max(-120, Math.min(120, offsetObj.x + nx * push));
            offsetObj.y = Math.max(-40, Math.min(110, offsetObj.y + ny * push));
            offsetObj.rot = Math.max(-22, Math.min(22, (knobScreenX - (rect.left + rect.width / 2)) * -0.09));
            setOffsetFn({ ...offsetObj });
          }
        };

        collideElement(checkboxRowRef.current, p.checkOffset, setCheckOffset);
        collideElement(submitBtnRef.current, p.submitOffset, setSubmitOffset);
      }

      // Compute integer rating 1..5 from knobX
      const ratio = (p.knobX - p.leftX) / (p.rightX - p.leftX);
      const nextRating = Math.max(1, Math.min(5, Math.round(ratio * 4) + 1));
      setRating((prev) => (prev !== nextRating ? nextRating : prev));

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Anchor pins
      [p.leftX, p.rightX].forEach((ax) => {
        ctx.beginPath();
        ctx.arc(ax, p.anchorY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#9CA3AF';
        ctx.fill();
      });

      // Track / Elastic Rope
      ctx.beginPath();
      ctx.moveTo(p.leftX, p.anchorY);
      if (!isElastic) {
        ctx.lineTo(p.rightX, p.anchorY);
      } else {
        // Quadratic Bezier control point passing near the stretched knob
        const ctrlX = p.knobX;
        const ctrlY = p.knobY * 2 - p.anchorY;
        ctx.quadraticCurveTo(ctrlX, ctrlY, p.rightX, p.anchorY);
      }
      ctx.strokeStyle = isElastic ? '#60A5FA' : '#CBD5E1';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Active blue portion up to knob when rigid
      if (!isElastic) {
        ctx.beginPath();
        ctx.moveTo(p.leftX, p.anchorY);
        ctx.lineTo(p.knobX, p.knobY);
        ctx.strokeStyle = '#1DA1F2';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Bright blue circular handle (#1DA1F2)
      ctx.beginPath();
      ctx.arc(p.knobX, p.knobY, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#1DA1F2';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.5;
      ctx.stroke();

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

  const handlePointerDown = (e) => {
    const p = physicsRef.current;
    const pt = toCanvasPoint(e);
    if (Math.hypot(pt.x - p.knobX, pt.y - p.knobY) <= 28) {
      p.dragging = true;
      canvasRef.current.setPointerCapture(e.pointerId);
    } else if (!confirmed && Math.abs(pt.y - p.anchorY) <= 20) {
      p.dragging = true;
      p.knobX = Math.max(p.leftX, Math.min(p.rightX, pt.x));
      canvasRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const pt = toCanvasPoint(e);
    p.knobX = Math.max(p.leftX, Math.min(p.rightX, pt.x));
    if (confirmed) {
      p.knobY = Math.max(p.anchorY - 10, Math.min(240, pt.y));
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
      triggerInsult('Attempted submit without checking confirmation box');
      return;
    }

    if (rating < 5) {
      triggerInsult(`Attempted low rating (${rating}/5)`, {
        forcedLineId: Math.random() < 0.5 ? 22 : 1,
      });
      // Dodge sideways
      const dodgeX = submitOffset.x > 0 ? -95 : 95;
      const next = { x: dodgeX, y: (Math.random() - 0.5) * 26, rot: (Math.random() - 0.5) * 14 };
      physicsRef.current.submitOffset = next;
      setSubmitOffset(next);
      return;
    }

    setSubmittedRating(rating);
    setShowDossier(true);
  };

  const handleTryAgain = () => {
    setSubmittedRating(null);
    setConfirmed(false);
    setCheckOffset({ x: 0, y: 0, rot: 0 });
    setSubmitOffset({ x: 0, y: 0, rot: 0 });
    physicsRef.current.checkOffset = { x: 0, y: 0, rot: 0 };
    physicsRef.current.submitOffset = { x: 0, y: 0, rot: 0 };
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
    <div ref={containerRef} className="max-w-lg mx-auto bg-white border border-neutral-200 rounded-xl shadow-sm p-6 sm:p-8 overflow-visible">
      <div className="flex items-center justify-between mb-2">
        <span className="text-base font-medium text-neutral-800">Rating</span>
        <span className="text-base font-mono font-semibold text-neutral-900">{rating} / 5</span>
      </div>

      {/* Elastic Rope & Slider Canvas */}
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

      {/* Confirmation Checkbox & Submit Button (pushed by rope collisions) */}
      <div className="space-y-4 -mt-28 relative z-10">
        <label
          ref={checkboxRowRef}
          style={{
            transform: `translate(${checkOffset.x}px, ${checkOffset.y}px) rotate(${checkOffset.rot}deg)`,
          }}
          className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer select-none transition-transform duration-75 bg-white/80 p-2 rounded"
        >
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-neutral-400 text-[#1DA1F2] focus:ring-[#1DA1F2]"
          />
          <span>I confirm the rating is correct and cannot be changed once submitted</span>
        </label>

        <div className="flex items-center gap-3">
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
