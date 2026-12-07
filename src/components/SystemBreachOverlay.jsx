import React, { useEffect, useState } from 'react';

const BREACH_FRAMES = [
  'SYSTEM BREACH // UNAUTHORIZED OVERRIDE',
  'ERR_0xANZ_PANIC // SIGNAL HIJACKED',
  'CRITICAL FAILURE // KERNEL CORRUPTED',
  'WARNING // WHY DID YOU STOP SCROLLING?',
];

const HEX_LINES = [
  '0x000F4A10: CORRUPT_FRAMEBUFFER -> /dev/hero_viewport [FAULT]',
  '0x000F4A28: OVERRIDE_SIG=ANZ_ROOTKIT PID=1010 STATUS=0xDEAD',
  '0x000F4A40: IDLE_DETECTION > 5000ms :: NO_SCROLL_INPUT',
  '0x000F4A58: DUMPING DOM STACK... [FFFFFFFFFFFFFFFF]',
  '0x000F4A70: PORT_LOCKED :: SYSTEM RECOVERING...',
];

/**
 * Full-screen visual-only fake crash / SYSTEM BREACH jumpscare overlay.
 * Auto-dismisses after ~1.5s or immediately on click / Escape.
 */
export default function SystemBreachOverlay({ logoUrl = '/anz-logo.webp', onClose }) {
  const [frameIdx, setFrameIdx] = useState(0);

  useEffect(() => {
    const closeTimer = setTimeout(() => {
      onClose?.();
    }, 1500);

    const frameInterval = setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % BREACH_FRAMES.length);
    }, 110);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(closeTimer);
      clearInterval(frameInterval);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="System Breach Easter Egg"
      onClick={() => onClose?.()}
      className="fixed inset-0 z-[9999] overflow-hidden bg-[#050505] text-[#EDEAE4] cursor-pointer select-none flex items-center justify-center p-4 sm:p-8"
    >
      {/* Rapid strobe crimson/black/invert backdrop */}
      <div
        aria-hidden="true"
        className="breach-flash-layer absolute inset-0 pointer-events-none"
      />

      {/* Giant distorted ANZ emblem watermark */}
      <img
        src={logoUrl}
        alt=""
        aria-hidden="true"
        className="breach-shake-layer absolute inset-0 m-auto w-[75vmin] h-[75vmin] object-contain opacity-30 mix-blend-screen invert contrast-200 pointer-events-none"
      />

      {/* CRT scanlines & horizontal glitch tear bars */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-80"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0,0,0,0.65) 0px, rgba(0,0,0,0.65) 2px, rgba(255,0,40,0.12) 3px, transparent 4px)',
        }}
      />
      <div
        aria-hidden="true"
        className="breach-tear-top absolute left-0 right-0 top-[22%] h-7 bg-[#ff1e3c]/60 mix-blend-difference pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="breach-tear-bot absolute left-0 right-0 bottom-[26%] h-10 bg-[#EDEAE4]/40 mix-blend-difference pointer-events-none"
      />

      {/* Shaking horror terminal crash window */}
      <div className="breach-shake-layer relative z-10 w-full max-w-3xl border-2 border-[#ff1e3c] bg-[#090406]/95 p-5 sm:p-8 shadow-[0_0_70px_rgba(255,30,60,0.55)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#ff1e3c]/50 pb-3 mb-4 font-mono-telemetry text-[11px] sm:text-xs uppercase tracking-[0.2em]">
          <span className="text-[#ff2a4b] font-bold">
            [!] FATAL KERNEL EXCEPTION // ANZ_OVERRIDE
          </span>
          <span className="px-2 py-0.5 bg-[#ff1e3c] text-[#050505] font-bold">
            ERR 0xDEAD
          </span>
        </div>

        <p className="font-display text-4xl sm:text-6xl md:text-7xl uppercase leading-[0.92] tracking-tight text-[#ff2a4b] mb-3">
          {BREACH_FRAMES[frameIdx]}
        </p>

        <p className="font-mono-telemetry text-xs sm:text-sm uppercase tracking-[0.18em] text-[#EDEAE4] bg-[#ff1e3c]/20 border border-[#ff1e3c]/60 px-3 py-2 mb-5">
          &gt;&gt; IDLE VIEWPORT DETECTED :: YOU DID NOT SCROLL &lt;&lt;
        </p>

        <div className="space-y-1.5 font-mono-telemetry text-[11px] sm:text-xs text-[#ffb3bf]/90 border-t border-[#ff1e3c]/30 pt-4">
          {HEX_LINES.map((line, i) => (
            <div
              key={i}
              className={i === frameIdx % HEX_LINES.length ? 'text-[#EDEAE4] font-bold bg-[#ff1e3c]/30 px-1.5' : 'px-1.5'}
            >
              {line}
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between text-[10px] font-mono-telemetry uppercase tracking-[0.22em] text-[#8E8A82]">
          <span>MEM_DUMP: 100% // PORT_RECOVERY_IN_PROGRESS</span>
          <span>[CLICK / ESC TO DISMISS]</span>
        </div>
      </div>
    </div>
  );
}
