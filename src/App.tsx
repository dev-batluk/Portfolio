import { useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactsSection } from './components/ContactsSection';
import { FloatingDock } from './components/FloatingDock';
import { FloralValleyBg } from './components/FloralValleyBg';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProjectModal } from './components/ProjectModal';
import { ServicesSection } from './components/ServicesSection';
import { WorksSection } from './components/WorksSection';
import type { ProjectItem } from './config/site';

export function App() {
  const gatherRef = useRef(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );

  const handleGatherChange = useCallback((active: boolean) => {
    gatherRef.current = active;
  }, []);

  const handleSelectProject = useCallback(
    (project: ProjectItem, triggerEl: HTMLButtonElement) => {
      lastTriggerRef.current = triggerEl;
      setSelectedProject(project);
    },
    [],
  );

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>('.reveal, .reveal-text'),
    );
    if (nodes.length === 0) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduced || !('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' },
    );

    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative min-h-screen">
      <FloralValleyBg gatherRef={gatherRef} />
      <div className="film-grain" aria-hidden="true" />
      <Header />

      <main className="relative z-10">
        <Hero onGatherChange={handleGatherChange} />

        <div className="sections-scrim relative z-10">
          <AboutSection />
          <WorksSection onSelectProject={handleSelectProject} />
          <ServicesSection />
        </div>

        <ContactsSection />
      </main>

      <Footer />
      <FloatingDock hidden={selectedProject !== null} />

      <ProjectModal project={selectedProject} onClose={handleCloseModal} />
    </div>
  );
}

export default App;
