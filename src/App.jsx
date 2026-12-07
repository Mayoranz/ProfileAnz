import React, { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import { useGithubTelemetry } from './hooks/useGithubTelemetry';

const TrackDualitySection = lazy(() => import('./components/TrackDualitySection'));
const ProjectGarage = lazy(() => import('./components/ProjectGarage'));
const TrophyCabinet = lazy(() => import('./components/TrophyCabinet'));
const TelemetrySection = lazy(() => import('./components/TelemetrySection'));
const FooterPitWall = lazy(() => import('./components/FooterPitWall'));
const ProjectModal = lazy(() => import('./components/ProjectModal'));
const CertificateModal = lazy(() => import('./components/CertificateModal'));
const TrackGlitchOverlay = lazy(() => import('./components/TrackGlitchOverlay'));

/**
 * Mounts below-the-fold sections when they approach the viewport,
 * when the user clicks a nav anchor (#...), or after idle.
 */
function DeferredSection({ id, minHeight = 600, forceLoad = false, children }) {
  const [shouldMount, setShouldMount] = useState(forceLoad);
  const sentinelRef = useRef(null);

  useEffect(() => {
    if (forceLoad) {
      setShouldMount(true);
      return;
    }
    if (shouldMount) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    // Fallback: warm up below-the-fold sections after page settles / on hash navigation
    const onHashOrScroll = () => setShouldMount(true);
    window.addEventListener('hashchange', onHashOrScroll, { once: true });
    const idleTimer = setTimeout(() => setShouldMount(true), 6000);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHashOrScroll);
      clearTimeout(idleTimer);
    };
  }, [shouldMount, forceLoad]);

  if (!shouldMount) {
    return (
      <div
        id={id}
        ref={sentinelRef}
        style={{ minHeight }}
        className="bg-[#0F0F0F]"
        aria-hidden="true"
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div
          id={id}
          style={{ minHeight }}
          className="bg-[#0F0F0F]"
          aria-hidden="true"
        />
      }
    >
      {children}
    </Suspense>
  );
}

export default function App() {
  const [bootComplete, setBootComplete] = useState(false);
  const [trackMode, setTrackModeState] = useState('ON TRACK');
  const [glitchTransition, setGlitchTransition] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [forceBelowFold, setForceBelowFold] = useState(false);
  const telemetry = useGithubTelemetry('Mayoranz');

  const handleBootComplete = useCallback(() => {
    setBootComplete(true);
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      setForceBelowFold(true);
    }
  }, []);

  // Trigger a GSAP Glitch Cutover whenever switching between ON TRACK and OFF TRACK
  const handleSetTrackMode = useCallback((nextMode) => {
    setForceBelowFold(true);
    setGlitchTransition({ id: Date.now(), mode: nextMode });
    setTimeout(() => {
      setTrackModeState(nextMode);
    }, 110);
  }, []);

  return (
    <div data-ssr="true" className="min-h-screen bg-[#0F0F0F] text-[#EDEAE4] relative">
      {!bootComplete && <Preloader onComplete={handleBootComplete} />}

      {glitchTransition && (
        <Suspense fallback={null}>
          <TrackGlitchOverlay glitchTransition={glitchTransition} />
        </Suspense>
      )}

      <Navbar trackMode={trackMode} setTrackMode={handleSetTrackMode} />

      <main>
        <HeroSection
          bootComplete={bootComplete}
          trackMode={trackMode}
          setTrackMode={handleSetTrackMode}
          liveRepoCount={telemetry.user.public_repos}
          githubAvatarUrl={telemetry.user.avatar_url}
        />

        <DeferredSection id="duality-section" minHeight={680} forceLoad={forceBelowFold}>
          <TrackDualitySection trackMode={trackMode} setTrackMode={handleSetTrackMode} />
        </DeferredSection>

        <DeferredSection id="garage" minHeight={900} forceLoad={forceBelowFold}>
          <ProjectGarage onSelectProject={(project) => setSelectedProject(project)} />
        </DeferredSection>

        <DeferredSection id="trophies" minHeight={650} forceLoad={forceBelowFold}>
          <TrophyCabinet
            onSelectCertificate={(cert) => setSelectedCertificate(cert)}
          />
        </DeferredSection>

        <DeferredSection id="telemetry" minHeight={650} forceLoad={forceBelowFold}>
          <TelemetrySection telemetry={telemetry} />
        </DeferredSection>
      </main>

      <DeferredSection id="pitwall" minHeight={360} forceLoad={forceBelowFold}>
        <FooterPitWall />
      </DeferredSection>

      {selectedProject && (
        <Suspense fallback={null}>
          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        </Suspense>
      )}

      {selectedCertificate && (
        <Suspense fallback={null}>
          <CertificateModal
            certificate={selectedCertificate}
            onClose={() => setSelectedCertificate(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
