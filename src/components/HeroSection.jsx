import React, { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import {
  ArrowDownRight,
  MapPin,
} from 'lucide-react';
import { PROFILE_DATA } from '../data/profileData';
import GlitchText from './GlitchText';

const SystemBreachOverlay = lazy(() => import('./SystemBreachOverlay'));

export default function HeroSection({
  bootComplete,
  trackMode,
  setTrackMode,
  liveRepoCount,
  githubAvatarUrl,
}) {
  const heroRef = useRef(null);
  const topStripRef = useRef(null);
  const titleLeftWrapRef = useRef(null);
  const titleRightWrapRef = useRef(null);
  const titleLeftRef = useRef(null);
  const titleRightRef = useRef(null);
  const leftCardRef = useRef(null);
  const portraitCardRef = useRef(null);
  const portraitImgRef = useRef(null);
  const glitchFullRef = useRef(null);
  const sliceTopRef = useRef(null);
  const sliceMidRef = useRef(null);
  const sliceBotRef = useRef(null);
  const scanlineRef = useRef(null);
  const glitchBadgeRef = useRef(null);
  const rightCardRef = useRef(null);
  const hasPlayedIntro = useRef(false);
  const isGlitchingRef = useRef(false);
  const glitchTimersRef = useRef([]);

  // Click counter:
  // - 0 clicks: formal photo primary, glitching github avatar
  // - 1-9 clicks: github avatar primary, glitching formal photo
  // - 10 clicks (Easter Egg): ANZ logo primary, permanent continuous glitch, locked forever!
  const [clickCount, setClickCount] = useState(0);
  const [glitchLayersReady, setGlitchLayersReady] = useState(false);
  const [showBreachJumpscare, setShowBreachJumpscare] = useState(false);
  const hasTriggeredBreachRef = useRef(false);
  const hasScrolledAfterLockRef = useRef(false);

  const isEasterEggLocked = clickCount >= 10;
  const isLockedToGithub = clickCount >= 1;

  const isOnTrack = trackMode === 'ON TRACK';

  const resolvedGithubUrl = githubAvatarUrl || PROFILE_DATA.avatarUrl;
  const formalPhotoUrl = PROFILE_DATA.formalPhotoUrl || '/andhika-profile-680.webp';
  const formalPhotoSrcSet = PROFILE_DATA.formalPhotoSrcSet;
  const anzLogoUrl = PROFILE_DATA.logoUrl || '/anz-logo.webp';
  const badgeLogoUrl = PROFILE_DATA.badgeLogoUrl || anzLogoUrl;

  // Primary image vs. Secondary (Glitch) image swap based on lock & easter egg state
  let primaryPortraitSrc = formalPhotoUrl;
  let glitchPortraitSrc = resolvedGithubUrl;

  if (isEasterEggLocked) {
    primaryPortraitSrc = anzLogoUrl;
    glitchPortraitSrc = resolvedGithubUrl;
  } else if (isLockedToGithub) {
    primaryPortraitSrc = resolvedGithubUrl;
    glitchPortraitSrc = formalPhotoUrl;
  }

  // Defer secondary hidden glitch image layers so initial LCP image gets 100% priority
  useEffect(() => {
    const timer = setTimeout(() => {
      setGlitchLayersReady(true);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  // Zero-dependency lightweight Error Glitch Burst (pure GPU styles + timers)
  const triggerGlitchBurst = useCallback((onPeakCallback) => {
    if (
      !portraitImgRef.current ||
      !glitchFullRef.current ||
      !sliceTopRef.current ||
      !sliceMidRef.current ||
      !sliceBotRef.current
    ) {
      if (onPeakCallback) onPeakCallback();
      return;
    }

    if (isGlitchingRef.current && !onPeakCallback) return;
    isGlitchingRef.current = true;

    glitchTimersRef.current.forEach(clearTimeout);
    glitchTimersRef.current = [];

    const rand = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
    sliceTopRef.current.style.clipPath = `inset(${rand(4, 22)}% 0 ${rand(60, 76)}% 0)`;
    sliceMidRef.current.style.clipPath = `inset(${rand(32, 48)}% 0 ${rand(28, 44)}% 0)`;
    sliceBotRef.current.style.clipPath = `inset(${rand(64, 78)}% 0 ${rand(4, 18)}% 0)`;

    const resetGlitch = () => {
      [
        glitchFullRef.current,
        sliceTopRef.current,
        sliceMidRef.current,
        sliceBotRef.current,
        scanlineRef.current,
      ].forEach((el) => {
        if (!el) return;
        el.style.opacity = '0';
        el.style.transform = '';
      });
      if (portraitImgRef.current) {
        portraitImgRef.current.style.transform = '';
        portraitImgRef.current.style.filter = '';
      }
      isGlitchingRef.current = false;
    };

    const schedule = (fn, ms) => {
      const id = setTimeout(fn, ms);
      glitchTimersRef.current.push(id);
    };

    // Frame 1: Signal tear
    if (scanlineRef.current) scanlineRef.current.style.opacity = '0.85';
    portraitImgRef.current.style.transform = 'translate3d(-7px, 0, 0) skewX(-2.5deg)';
    portraitImgRef.current.style.filter = 'contrast(1.35) brightness(1.1)';
    sliceTopRef.current.style.opacity = '1';
    sliceTopRef.current.style.transform = 'translate3d(18px, 0, 0)';
    sliceMidRef.current.style.opacity = '1';
    sliceMidRef.current.style.transform = 'translate3d(-22px, 0, 0)';

    // Frame 2: Full alternate portrait flash
    schedule(() => {
      if (!glitchFullRef.current || !portraitImgRef.current) return;
      glitchFullRef.current.style.opacity = '0.92';
      glitchFullRef.current.style.transform = 'translate3d(5px, 0, 0) scale(1.02)';
      if (sliceBotRef.current) {
        sliceBotRef.current.style.opacity = '1';
        sliceBotRef.current.style.transform = 'translate3d(15px, 0, 0)';
      }
      portraitImgRef.current.style.transform = 'translate3d(8px, 0, 0) skewX(2deg)';
    }, 45);

    // Frame 3: Peak callback + slice reverse
    schedule(() => {
      if (onPeakCallback) onPeakCallback();
      if (glitchFullRef.current) {
        glitchFullRef.current.style.opacity = '0';
        glitchFullRef.current.style.transform = '';
      }
      if (sliceTopRef.current) sliceTopRef.current.style.transform = 'translate3d(-16px, 0, 0)';
      if (sliceMidRef.current) sliceMidRef.current.style.transform = 'translate3d(20px, 0, 0)';
    }, 105);

    // Frame 4: Second sharp flash
    schedule(() => {
      if (glitchFullRef.current) {
        glitchFullRef.current.style.opacity = '0.96';
        glitchFullRef.current.style.transform = 'translate3d(-4px, 0, 0)';
        glitchFullRef.current.style.filter = 'contrast(1.25)';
      }
      if (sliceBotRef.current) sliceBotRef.current.style.transform = 'translate3d(-18px, 0, 0)';
    }, 150);

    // Frame 5: Clean snap back
    schedule(resetGlitch, 230);
  }, []);

  useEffect(() => {
    return () => glitchTimersRef.current.forEach(clearTimeout);
  }, []);

  // 5-second non-scroll jumpscare trigger after ANZ logo Easter Egg unlocks
  useEffect(() => {
    if (!isEasterEggLocked || hasTriggeredBreachRef.current || hasScrolledAfterLockRef.current) {
      return;
    }

    // Preload overlay chunk during the 5s window so it snaps in with 0ms delay
    import('./SystemBreachOverlay');

    const initialScrollY = window.scrollY;
    let timerId = null;

    const onScrollCancel = () => {
      if (Math.abs(window.scrollY - initialScrollY) > 12) {
        hasScrolledAfterLockRef.current = true;
        if (timerId) {
          clearTimeout(timerId);
          timerId = null;
        }
        window.removeEventListener('scroll', onScrollCancel);
      }
    };

    window.addEventListener('scroll', onScrollCancel, { passive: true });
    timerId = setTimeout(() => {
      window.removeEventListener('scroll', onScrollCancel);
      if (!hasScrolledAfterLockRef.current && !hasTriggeredBreachRef.current) {
        hasTriggeredBreachRef.current = true;
        setShowBreachJumpscare(true);
      }
    }, 5000);

    return () => {
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('scroll', onScrollCancel);
    };
  }, [isEasterEggLocked]);

  // Periodic Occasional Error Glitch Loop (runs before easter egg lock)
  useEffect(() => {
    if (!bootComplete || isEasterEggLocked) return;

    let timeoutId;
    let isCancelled = false;

    const scheduleNextGlitch = () => {
      const nextDelay = Math.floor(2600 + Math.random() * 1800);
      timeoutId = setTimeout(() => {
        if (isCancelled || isEasterEggLocked) return;
        triggerGlitchBurst();
        scheduleNextGlitch();
      }, nextDelay);
    };

    const initialTimer = setTimeout(() => {
      if (isCancelled || isEasterEggLocked) return;
      triggerGlitchBurst();
      scheduleNextGlitch();
    }, 2200);

    return () => {
      isCancelled = true;
      clearTimeout(initialTimer);
      clearTimeout(timeoutId);
    };
  }, [bootComplete, isEasterEggLocked, triggerGlitchBurst]);

  // Click handler:
  // - 1st click: switches primary image to GitHub profile
  // - 2nd to 9th clicks: glitch burst + increments click counter
  // - 10th click (Easter Egg): intense glitch overload -> locks permanently into ANZ Logo with continuous glitch!
  const handlePortraitClick = () => {
    if (!glitchLayersReady) {
      setGlitchLayersReady(true);
    }
    if (isEasterEggLocked) {
      return;
    }

    const nextCount = clickCount + 1;

    if (nextCount >= 10) {
      triggerGlitchBurst(() => {
        setClickCount(10);
      });
    } else if (nextCount === 1) {
      triggerGlitchBurst(() => {
        setClickCount(1);
      });
    } else {
      triggerGlitchBurst(() => {
        setClickCount(nextCount);
      });
    }
  };

  // 1. Lightweight GPU-composited scroll parallax (no ScrollTrigger / no forced reflow)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const y = window.scrollY;
        const vh = window.innerHeight || 800;
        if (y > vh * 1.2) return;
        const ratio = Math.min(1, y / vh);
        if (titleLeftWrapRef.current) {
          titleLeftWrapRef.current.style.transform = `translate3d(${(-ratio * 7).toFixed(2)}%, 0, 0)`;
        }
        if (titleRightWrapRef.current) {
          titleRightWrapRef.current.style.transform = `translate3d(${(ratio * 7).toFixed(2)}%, 0, 0)`;
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // 2. Mark hero intro played cleanly without hiding initial LCP content
  useEffect(() => {
    if (!bootComplete || hasPlayedIntro.current) return;
    hasPlayedIntro.current = true;
  }, [bootComplete]);

  // 3. Glitch transition when switching ON TRACK <-> OFF TRACK
  useEffect(() => {
    if (!hasPlayedIntro.current) return;
    triggerGlitchBurst();
  }, [trackMode, triggerGlitchBurst]);

  // 4. Lightweight GPU mouse parallax & portrait tilt (zero GSAP)
  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;

    let rafId = null;
    let lastX = 0;
    let lastY = 0;

    const applyTilt = () => {
      rafId = null;
      const xNorm = (lastX / (window.innerWidth || 1) - 0.5) * 2;
      const yNorm = (lastY / (window.innerHeight || 1) - 0.5) * 2;
      if (titleLeftRef.current) {
        titleLeftRef.current.style.transform = `translate3d(${(xNorm * -14).toFixed(1)}px, 0, 0)`;
      }
      if (titleRightRef.current) {
        titleRightRef.current.style.transform = `translate3d(${(xNorm * 14).toFixed(1)}px, 0, 0)`;
      }
      if (portraitCardRef.current) {
        portraitCardRef.current.style.transform = `perspective(1000px) rotateY(${(xNorm * 4).toFixed(2)}deg) rotateX(${(yNorm * -3).toFixed(2)}deg)`;
      }
    };

    const handleMouseMove = (e) => {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(applyTilt);
    };

    const handleMouseLeave = () => {
      if (titleLeftRef.current) titleLeftRef.current.style.transform = '';
      if (titleRightRef.current) titleRightRef.current.style.transform = '';
      if (portraitCardRef.current) portraitCardRef.current.style.transform = '';
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    heroEl.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      heroEl.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-screen pt-24 sm:pt-28 pb-16 flex flex-col justify-between overflow-hidden bg-[#0F0F0F] bg-telemetry-grid"
    >
      {/* Top Editorial Info Strip */}
      <div
        ref={topStripRef}
        className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 min-h-[42px] flex flex-wrap items-center justify-between gap-4 text-xs font-mono-telemetry uppercase tracking-widest text-[#8E8A82] border-b border-[#262626] pb-4"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#1A1A1A] border border-[#262626] text-[#C5B396] font-bold">
            <img
              src={badgeLogoUrl}
              alt="ANZ"
              width="14"
              height="14"
              decoding="async"
              className="w-3.5 h-3.5 object-cover rounded-sm"
            />
            <span>{PROFILE_DATA.monogram}</span>
          </span>
          <span className="text-[#EDEAE4]">
            {PROFILE_DATA.school} — {PROFILE_DATA.major}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5 text-[#8E8A82]">
            <MapPin className="w-3.5 h-3.5 text-[#C5B396]" aria-hidden="true" />
            {PROFILE_DATA.location}
          </span>
          <span className="hidden sm:inline text-[#C5B396]">
            {liveRepoCount || PROFILE_DATA.stats.publicRepos} REPOSITORIES
          </span>
        </div>
      </div>

      {/* Main Hero Stage */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-8 mt-4 lg:mt-6 mb-auto py-4 lg:py-8">
        {/* Background Editorial Typography */}
        <div
          className="pointer-events-none select-none flex flex-col items-center justify-center text-center leading-[0.88] mb-6 lg:mb-0"
          aria-hidden="true"
        >
          <div ref={titleLeftWrapRef} className="w-full overflow-hidden px-2 h-[16vw] sm:h-[14vw] lg:h-[11.2rem] flex items-center justify-center">
            <div
              ref={titleLeftRef}
              className="font-display text-[15vw] sm:text-[13.5vw] lg:text-[11rem] uppercase tracking-tight text-[#EDEAE4] transition-transform duration-300 ease-out"
            >
              <GlitchText
                text={isOnTrack ? 'MAYORANZ' : 'CREATIVE'}
                triggerKey={trackMode}
                minDelay={2800}
                maxDelay={5200}
              />
            </div>
          </div>
          <div ref={titleRightWrapRef} className="w-full overflow-hidden px-2 -mt-2 sm:-mt-4 h-[14vw] sm:h-[12.5vw] lg:h-[9.6rem] flex items-center justify-center">
            <div
              ref={titleRightRef}
              className="font-display text-[13vw] sm:text-[12vw] lg:text-[9.5rem] uppercase tracking-tight text-stroke-sand transition-transform duration-300 ease-out"
            >
              <GlitchText
                text={isOnTrack ? 'FULL STACK' : 'OFF TRACK'}
                triggerKey={trackMode}
                minDelay={3400}
                maxDelay={6000}
              />
            </div>
          </div>
        </div>

        {/* Center Foreground Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch lg:-mt-20">
          {/* Left Column: Narrative & Mode Callout */}
          <div
            ref={leftCardRef}
            className="lg:col-span-4 flex flex-col justify-between bg-[#141414] border border-[#262626] p-6 rounded-lg"
          >
            <div className="space-y-4">
              <div className="hero-mode-copy inline-flex items-center gap-2 px-2.5 py-1 bg-[#1A1A1A] border border-[#262626] font-mono-telemetry text-[11px] uppercase tracking-widest text-[#C5B396]">
                <GlitchText
                  text={
                    isOnTrack
                      ? 'ON TRACK — SOFTWARE ENGINEERING'
                      : 'OFF TRACK — PHOTOGRAPHY & DESIGN'
                  }
                  triggerKey={trackMode}
                  minDelay={3800}
                  maxDelay={7200}
                />
              </div>

              <h1 className="hero-mode-copy font-tech font-bold text-2xl sm:text-3xl text-[#EDEAE4] uppercase leading-tight">
                <GlitchText
                  text={PROFILE_DATA.fullName}
                  triggerKey={trackMode}
                  minDelay={4200}
                  maxDelay={8200}
                />
                <span className="block text-[#C5B396] text-base sm:text-lg font-normal mt-1">
                  <GlitchText
                    text={
                      isOnTrack
                        ? `${PROFILE_DATA.handle} (${PROFILE_DATA.monogram}) — Full-Stack Web & Flutter Developer`
                        : `${PROFILE_DATA.handle} (${PROFILE_DATA.monogram}) — DSLR Photographer & 3D Designer`
                    }
                    triggerKey={trackMode}
                    minDelay={4500}
                    maxDelay={8500}
                  />
                </span>
              </h1>

              <p className="hero-mode-copy text-sm text-[#8E8A82] leading-relaxed">
                {isOnTrack
                  ? 'Andhika Noor Hidayat (Andhika Noor / Mayoranz / ANZ) — membangun aplikasi web full-stack (React, TypeScript, Laravel, Node.js) dan aplikasi mobile lintas platform (Flutter & Dart) dengan arsitektur yang rapi dan terukur.'
                  : 'Andhika Noor Hidayat (Andhika Noor / Mayoranz / ANZ) — di luar penulisan kode, aktif memotret menggunakan kamera DSLR, mengolah tone warna di Adobe Lightroom, membuat pemodelan 3D di Blender, serta merancang ilustrasi vektor.'}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-[#262626] flex flex-wrap items-center gap-3">
              <a
                href="#garage"
                className="group inline-flex items-center gap-2 bg-[#EDEAE4] hover:bg-[#C5B396] text-[#0F0F0F] font-tech font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-md transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>LIHAT PROYEK</span>
                <ArrowDownRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => setTrackMode(isOnTrack ? 'OFF TRACK' : 'ON TRACK')}
                className="inline-flex items-center gap-2 bg-[#1A1A1A] hover:border-[#C5B396] text-[#EDEAE4] border border-[#262626] font-mono-telemetry text-xs uppercase tracking-wider px-4 py-3 rounded-md transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
              >
                <span>MODE: {isOnTrack ? 'OFF TRACK' : 'ON TRACK'}</span>
              </button>
            </div>
          </div>

          {/* Center Column: Interactive Glitch Portrait Frame (LCP Candidate Image) */}
          <div className="lg:col-span-4 flex justify-center">
            <figure
              ref={portraitCardRef}
              onMouseEnter={() => {
                if (!glitchLayersReady) setGlitchLayersReady(true);
              }}
              className={`group relative w-full max-w-[340px] rounded-lg bg-[#141414] p-2 border transition-all duration-300 ease-out select-none ${
                isEasterEggLocked
                  ? 'border-[#C5B396] shadow-[0_0_25px_rgba(197,179,150,0.18)]'
                  : 'border-[#262626] hover:border-[#C5B396]'
              }`}
            >
              <div className="relative rounded overflow-hidden bg-[#0F0F0F] aspect-[4/4.6]">
                {/* Dedicated accessible button overlay */}
                <button
                  type="button"
                  onClick={handlePortraitClick}
                  aria-label={
                    isEasterEggLocked
                      ? 'Easter Egg: Logo ANZ terkunci dengan efek glitch permanen'
                      : isLockedToGithub
                      ? `Ganti foto profil GitHub Mayoranz (${clickCount}/10)`
                      : 'Ubah foto utama ke profil GitHub Mayoranz'
                  }
                  className={`absolute inset-0 z-40 w-full h-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5B396] ${
                    isEasterEggLocked ? 'cursor-not-allowed' : 'cursor-pointer'
                  }`}
                />

                {/* Top Glitch Status Indicator Pill */}
                <div
                  ref={glitchBadgeRef}
                  aria-hidden="true"
                  className="absolute top-3 left-3 right-3 z-30 flex items-center justify-between pointer-events-none"
                >
                  <span
                    className={`px-2 py-0.5 rounded bg-[#0F0F0F]/90 border font-mono-telemetry text-[10px] uppercase tracking-widest ${
                      isEasterEggLocked
                        ? 'border-[#C5B396] text-[#EDEAE4] font-bold'
                        : 'border-[#262626] text-[#C5B396]'
                    }`}
                  >
                    {isEasterEggLocked
                      ? 'EASTER_EGG // ANZ OVERRIDE'
                      : isLockedToGithub
                      ? `SYNC // GITHUB ID [${clickCount}/10]`
                      : 'ERR_GLITCH // CLICK PHOTO'}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded bg-[#0F0F0F]/90 border font-mono-telemetry text-[10px] ${
                      isEasterEggLocked
                        ? 'border-[#C5B396] text-[#C5B396]'
                        : 'border-[#262626] text-[#8E8A82]'
                    }`}
                  >
                    {isEasterEggLocked ? 'PERMANENT' : isLockedToGithub ? 'LOCKED' : '01 / 02'}
                  </span>
                </div>

                {/* 1. Primary Hero LCP Image */}
                <img
                  ref={portraitImgRef}
                  src={primaryPortraitSrc}
                  srcSet={!isLockedToGithub && !isEasterEggLocked ? formalPhotoSrcSet : undefined}
                  sizes={!isLockedToGithub && !isEasterEggLocked ? '(max-width: 640px) 340px, 340px' : undefined}
                  alt={
                    isEasterEggLocked
                      ? 'Logo Resmi ANZ — Andhika Noor Hidayat (Mayoranz)'
                      : `${PROFILE_DATA.fullName} (Andhika Noor / ${PROFILE_DATA.handle} / ${PROFILE_DATA.monogram}) — Full-Stack Developer`
                  }
                  fetchPriority="high"
                  decoding="async"
                  width="340"
                  height="390"
                  className={`w-full h-full object-cover object-center ${
                    isEasterEggLocked ? 'glitch-permanent-main' : ''
                  }`}
                />

                {glitchLayersReady && (
                  <>
                    {/* 2. Secondary Full Glitch Flash Layer */}
                    <img
                      ref={glitchFullRef}
                      src={glitchPortraitSrc}
                      alt=""
                      aria-hidden="true"
                      fetchPriority="low"
                      decoding="async"
                      width="340"
                      height="390"
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-0 mix-blend-normal"
                    />

                    {/* 3. Horizontal Glitch Slice — Top Band */}
                    <img
                      ref={sliceTopRef}
                      src={isEasterEggLocked ? primaryPortraitSrc : glitchPortraitSrc}
                      alt=""
                      aria-hidden="true"
                      fetchPriority="low"
                      decoding="async"
                      width="340"
                      height="390"
                      style={{
                        filter: 'drop-shadow(4px 0 0 rgba(197,179,150,0.75)) drop-shadow(-4px 0 0 rgba(15,15,15,0.85))',
                      }}
                      className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-0 ${
                        isEasterEggLocked ? 'glitch-permanent-slice-1' : ''
                      }`}
                    />

                    {/* 4. Horizontal Glitch Slice — Middle Band */}
                    <img
                      ref={sliceMidRef}
                      src={isEasterEggLocked ? anzLogoUrl : glitchPortraitSrc}
                      alt=""
                      aria-hidden="true"
                      fetchPriority="low"
                      decoding="async"
                      width="340"
                      height="390"
                      style={{
                        filter: 'drop-shadow(-5px 0 0 rgba(237,234,228,0.7)) drop-shadow(4px 0 0 rgba(197,179,150,0.7))',
                      }}
                      className={`pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-0 ${
                        isEasterEggLocked ? 'glitch-permanent-slice-2' : ''
                      }`}
                    />

                    {/* 5. Horizontal Glitch Slice — Bottom Band */}
                    <img
                      ref={sliceBotRef}
                      src={glitchPortraitSrc}
                      alt=""
                      aria-hidden="true"
                      fetchPriority="low"
                      decoding="async"
                      width="340"
                      height="390"
                      style={{
                        filter: 'drop-shadow(5px 0 0 rgba(197,179,150,0.8))',
                      }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-0"
                    />
                  </>
                )}

                {/* 6. Digital Scanline & Signal Tear Overlay */}
                <div
                  ref={scanlineRef}
                  aria-hidden="true"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, rgba(15,15,15,0.55) 0px, rgba(15,15,15,0.55) 2px, rgba(197,179,150,0.12) 2px, rgba(197,179,150,0.12) 4px)',
                  }}
                  className={`pointer-events-none absolute inset-0 z-20 opacity-0 ${
                    isEasterEggLocked ? 'glitch-permanent-scanlines' : ''
                  }`}
                />

                {/* Bottom Card Overlay (Flat Matte Bar) */}
                <figcaption className="pointer-events-none absolute bottom-0 inset-x-0 z-30 bg-[#141414]/95 border-t border-[#262626] p-4 flex items-end justify-between">
                  <div>
                    <span className="block font-mono-telemetry text-[10px] text-[#C5B396] uppercase tracking-widest mb-1">
                      {isEasterEggLocked
                        ? 'ANZ PROTOCOL // PERMANENT GLITCH'
                        : isLockedToGithub
                        ? `${PROFILE_DATA.handle} // GITHUB PROFILE`
                        : `${PROFILE_DATA.handle} // CLICK TO SWITCH`}
                    </span>
                    <h2 className="font-display text-xl text-[#EDEAE4] uppercase tracking-wide leading-none">
                      {isEasterEggLocked ? 'ANZ EMBLEM' : 'ANDHIKA N. HIDAYAT'}
                    </h2>
                    <p className="font-mono-telemetry text-[10px] text-[#8E8A82] mt-1">
                      {isEasterEggLocked ? 'SYSTEM ANOMALY // LOCKED' : 'SMKN 1 CIANJUR — PPLG'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#1A1A1A] border border-[#262626] font-mono-telemetry text-[10px] text-[#EDEAE4]">
                    <img
                      src={badgeLogoUrl}
                      alt="ANZ"
                      width="14"
                      height="14"
                      decoding="async"
                      className="w-3.5 h-3.5 object-cover rounded-sm"
                    />
                    <span>{PROFILE_DATA.monogram}</span>
                  </span>
                </figcaption>
              </div>
            </figure>
          </div>

          {/* Right Column: Clean Summary Specs */}
          <div
            ref={rightCardRef}
            className="lg:col-span-4 flex flex-col justify-between bg-[#141414] border border-[#262626] rounded-lg p-6"
          >
            <div>
              <div className="flex items-center justify-between border-b border-[#262626] pb-3 mb-4">
                <span className="font-mono-telemetry text-xs uppercase tracking-widest text-[#8E8A82]">
                  ARCHIVE SUMMARY
                </span>
                <span className="font-mono-telemetry text-xs text-[#C5B396]">
                  @{PROFILE_DATA.handle}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-[#0F0F0F] border border-[#262626] rounded-md p-3.5">
                  <span className="font-mono-telemetry text-[10px] text-[#8E8A82] uppercase block">
                    REPOSITORIES
                  </span>
                  <span className="font-display text-3xl text-[#EDEAE4]">
                    {liveRepoCount || PROFILE_DATA.stats.publicRepos}
                  </span>
                  <span className="font-mono-telemetry text-[10px] text-[#C5B396] block mt-0.5">
                    PUBLIC ARCHIVES
                  </span>
                </div>

                <div className="bg-[#0F0F0F] border border-[#262626] rounded-md p-3.5">
                  <span className="font-mono-telemetry text-[10px] text-[#8E8A82] uppercase block">
                    CURATED WORKS
                  </span>
                  <span className="font-display text-3xl text-[#C5B396]">12</span>
                  <span className="font-mono-telemetry text-[10px] text-[#8E8A82] block mt-0.5">
                    WEB • MOBILE • API
                  </span>
                </div>
              </div>
            </div>

            {/* Stack Pills */}
            <div className="space-y-2.5 pt-4 border-t border-[#262626]">
              <div className="flex items-center justify-between text-xs font-mono-telemetry text-[#8E8A82]">
                <span>CORE DISCIPLINES</span>
                <span className="text-[#EDEAE4]">WEB, MOBILE & VISUALS</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'React',
                  'TypeScript',
                  'Laravel',
                  'Node.js',
                  'Flutter',
                  'Dart',
                  'DSLR Photography',
                  'Blender 3D',
                ].map((item) => (
                  <span
                    key={item}
                    className="px-2.5 py-1 rounded bg-[#1A1A1A] border border-[#262626] hover:border-[#C5B396] transition-colors font-mono-telemetry text-[11px] text-[#EDEAE4]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Flat Editorial Ticker Marquee */}
      <div className="relative z-20 mt-8 bg-[#141414] text-[#8E8A82] py-3 border-y border-[#262626] overflow-hidden">
        <div className="animate-marquee-left flex items-center gap-8 font-mono-telemetry text-xs uppercase tracking-[0.25em]">
          {Array.from({ length: 2 }).map((_, idx) => (
            <React.Fragment key={idx}>
              <span className="text-[#EDEAE4]">ANDHIKA NOOR HIDAYAT</span>
              <span className="text-[#C5B396]">•</span>
              <span>FULL-STACK WEB DEVELOPER</span>
              <span className="text-[#C5B396]">•</span>
              <span>FLUTTER MOBILE DEVELOPMENT</span>
              <span className="text-[#C5B396]">•</span>
              <span>DSLR PHOTOGRAPHY & 3D VISUALS</span>
              <span className="text-[#C5B396]">•</span>
              <span>SMKN 1 CIANJUR (PPLG)</span>
              <span className="text-[#C5B396]">•</span>
            </React.Fragment>
          ))}
        </div>
      </div>
      {showBreachJumpscare && (
        <Suspense fallback={null}>
          <SystemBreachOverlay
            logoUrl={anzLogoUrl}
            onClose={() => setShowBreachJumpscare(false)}
          />
        </Suspense>
      )}
    </section>
  );
}
