import React, { useEffect, useRef, useState } from 'react';
import { PROFILE_DATA } from '../data/profileData';

// Session-level guard so the intro preloader can never replay more than once
let hasCompletedPreloader = false;

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(hasCompletedPreloader ? 100 : 0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDone, setIsDone] = useState(hasCompletedPreloader);
  const barRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (hasCompletedPreloader) {
      setIsDone(true);
      if (onCompleteRef.current) onCompleteRef.current();
      return;
    }

    let rafId = null;
    let leaveTimer = null;
    let doneTimer = null;
    let cancelled = false;

    const countDuration = 1100; // ms from 000% to 100%
    const startTime = performance.now();

    // Smooth cubic ease-in-out
    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const tick = (now) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / countDuration);
      const eased = easeInOutCubic(rawT);
      const nextVal = Math.round(eased * 100);

      setProgress(nextVal);
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${eased})`;
      }

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        leaveTimer = window.setTimeout(() => {
          if (cancelled) return;
          setIsLeaving(true);
          doneTimer = window.setTimeout(() => {
            if (cancelled) return;
            hasCompletedPreloader = true;
            setIsDone(true);
            if (onCompleteRef.current) onCompleteRef.current();
          }, 550);
        }, 120);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (leaveTimer) window.clearTimeout(leaveTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, []);

  if (isDone) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col justify-between bg-[#0F0F0F] p-6 sm:p-12 text-[#EDEAE4] select-none overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
        isLeaving ? '-translate-y-full pointer-events-none' : 'translate-y-0'
      }`}
      aria-hidden="true"
    >
      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#262626] pb-4 font-mono-telemetry text-xs tracking-widest uppercase text-[#8E8A82]">
        <div className="flex items-center gap-3">
          <img
            src={PROFILE_DATA.badgeLogoUrl || PROFILE_DATA.logoUrl}
            alt="ANZ"
            width="20"
            height="20"
            decoding="async"
            className="w-5 h-5 rounded-sm object-cover border border-[#262626]"
          />
          <span className="text-[#EDEAE4] font-bold">
            {PROFILE_DATA.monogram} — {PROFILE_DATA.fullName}
          </span>
        </div>
        <div>{PROFILE_DATA.location}</div>
      </div>

      {/* Center Counter */}
      <div className="relative z-10 my-auto flex flex-col items-center text-center">
        <p className="font-mono-telemetry text-xs uppercase tracking-[0.3em] text-[#8E8A82] mb-4">
          PORTFOLIO ARCHIVE
        </p>
        <div className="font-display text-7xl sm:text-9xl leading-none tracking-tight text-[#EDEAE4]">
          {String(progress).padStart(3, '0')}
          <span className="text-[#C5B396] text-3xl sm:text-5xl align-top ml-1">%</span>
        </div>
        <div className="mt-8 w-64 sm:w-80 h-[2px] bg-[#262626] overflow-hidden">
          <div
            ref={barRef}
            style={{ transform: 'scaleX(0)' }}
            className="h-full w-full origin-left bg-[#C5B396]"
          />
        </div>
      </div>

      {/* Bottom Status */}
      <div className="relative z-10 flex items-center justify-between border-t border-[#262626] pt-4 font-mono-telemetry text-xs text-[#8E8A82] uppercase tracking-widest">
        <span>{PROFILE_DATA.school} — PPLG</span>
        <span className="text-[#C5B396]">INDEX // 2026</span>
      </div>
    </div>
  );
}
