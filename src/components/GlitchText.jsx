import React, { useEffect, useRef, useState, useCallback } from 'react';

const ERROR_GLYPHS = '01X/#_█Ø749ERR//';

function randomStep(min, max, step = 150) {
  const steps = Math.max(1, Math.floor((max - min) / step));
  return min + Math.floor(Math.random() * (steps + 1)) * step;
}

export default function GlitchText({
  text,
  as: Tag = 'span',
  className = '',
  periodic = true,
  minDelay = 3200,
  maxDelay = 6800,
  glitchOnHover = true,
  triggerKey,
}) {
  const elRef = useRef(null);
  const [displayText, setDisplayText] = useState(text);
  const [isGlitching, setIsGlitching] = useState(false);
  const isAnimatingRef = useRef(false);
  const prevTextRef = useRef(text);
  const prevTriggerRef = useRef(triggerKey);

  // Short occasional partial-character error glitch (CSS/timer driven, zero GSAP)
  const runMicroGlitch = useCallback(() => {
    if (!elRef.current || isAnimatingRef.current || !text) return;
    isAnimatingRef.current = true;
    setIsGlitching(true);

    const chars = String(text).split('');
    const total = chars.length;

    const corruptSome = (intensity = 0.28) =>
      chars
        .map((ch) => {
          if (ch === ' ') return ' ';
          if (Math.random() < intensity) {
            return ERROR_GLYPHS[Math.floor(Math.random() * ERROR_GLYPHS.length)];
          }
          return ch;
        })
        .join('');

    const frames = [
      { text: corruptSome(total > 10 ? 0.25 : 0.4), tx: '-3px', sk: '-5deg', delay: 45 },
      { text: corruptSome(total > 10 ? 0.35 : 0.5), tx: '4px', sk: '4deg', delay: 95 },
      { text: text, tx: '-2px', sk: '0deg', delay: 140 },
      { text: corruptSome(0.2), tx: '3px', sk: '-3deg', delay: 185 },
      { text: text, tx: '0px', sk: '0deg', delay: 230, done: true },
    ];

    const timers = frames.map((f) =>
      setTimeout(() => {
        setDisplayText(f.text);
        if (elRef.current) {
          elRef.current.style.transform = f.done
            ? ''
            : `translate3d(${f.tx}, 0, 0) skewX(${f.sk})`;
        }
        if (f.done) {
          setIsGlitching(false);
          isAnimatingRef.current = false;
        }
      }, f.delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [text]);

  // Full scramble transition when text or triggerKey changes (e.g., ON TRACK <-> OFF TRACK)
  const runFullTransitionGlitch = useCallback((targetStr) => {
    if (!elRef.current) {
      setDisplayText(targetStr);
      return;
    }
    isAnimatingRef.current = true;
    setIsGlitching(true);

    const chars = String(targetStr).split('');
    const steps = 8;
    let step = 0;

    const intervalId = setInterval(() => {
      step += 1;
      const progress = step / steps;
      const revealCount = Math.floor(progress * chars.length);
      const next = chars
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < revealCount) return ch;
          return ERROR_GLYPHS[Math.floor(Math.random() * ERROR_GLYPHS.length)];
        })
        .join('');
      setDisplayText(next);

      if (elRef.current) {
        const offset = (step % 2 === 0 ? 1 : -1) * (6 - Math.floor(progress * 5));
        elRef.current.style.transform =
          step >= steps ? '' : `translate3d(${offset}px, 0, 0) skewX(${offset}deg)`;
      }

      if (step >= steps) {
        clearInterval(intervalId);
        setDisplayText(targetStr);
        setIsGlitching(false);
        isAnimatingRef.current = false;
      }
    }, 45);
  }, []);

  // Watch for text or triggerKey change
  useEffect(() => {
    if (prevTextRef.current !== text || prevTriggerRef.current !== triggerKey) {
      prevTextRef.current = text;
      prevTriggerRef.current = triggerKey;
      runFullTransitionGlitch(text);
    }
  }, [text, triggerKey, runFullTransitionGlitch]);

  // Periodic occasional error glitch
  useEffect(() => {
    if (!periodic) return;

    let timerId;
    let cancelled = false;

    const schedule = () => {
      const delay = randomStep(minDelay, maxDelay, 150);
      timerId = setTimeout(() => {
        if (cancelled) return;
        runMicroGlitch();
        schedule();
      }, delay);
    };

    schedule();
    return () => {
      cancelled = true;
      clearTimeout(timerId);
    };
  }, [periodic, minDelay, maxDelay, runMicroGlitch]);

  return (
    <Tag className="inline">
      <span className="sr-only">{text}</span>
      <span
        ref={elRef}
        aria-hidden="true"
        data-text={displayText}
        onMouseEnter={glitchOnHover ? runMicroGlitch : undefined}
        className={`editorial-glitch-text ${isGlitching ? 'is-glitching' : ''} ${className}`}
      >
        {displayText}
      </span>
    </Tag>
  );
}
