import { useState, useEffect, useCallback, memo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { getResponsiveImageProps } from '../utils/image';
import { useEscapeKey } from '../hooks';
import { ImageReveal, RevealHeading } from './ui/EditorialMotion';
import { ContactModal } from './ui/ContactModal';
import { RecoveryMessage } from './ui/RecoveryMessage';
import { BlueprintCorners } from './ui/BlueprintCorners';
import { LanguageSwitcher } from './LanguageSwitcher';
import { projectPath } from '../utils/projectSlug';
import { useTranslation } from '../i18n';

/**
 * MobileHome — Trang chủ 2D tối giản, phong cách editorial
 */
export const MobileHome = memo(function MobileHome() {
  const { projects, settings, isDataLoaded, error, fetchData } = useStore();
  const [contactOpen, setContactOpen] = useState(false);
  const { t, lang } = useTranslation();
  const { hash } = useLocation();

  const handleEscape = useCallback(() => {
    if (contactOpen) setContactOpen(false);
  }, [contactOpen]);
  useEscapeKey(handleEscape);

  useEffect(() => {
    if (hash !== '#about') return;
    const frame = requestAnimationFrame(() => document.getElementById('about')?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);

  const currentDate = new Date();
  const day = currentDate.getDate().toString().padStart(2, '0');
  const month = currentDate.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { month: 'long' });
  const year = currentDate.getFullYear();
  const intro = lang === 'vi' ? settings?.heroDescription || t.mobile.introFallback : t.mobile.introFallback;

  return (
    <div className="min-h-screen bg-paper text-ink overflow-x-hidden selection:bg-accent-200 font-sans">

      {/* ━━━ HERO SECTION ━━━ */}
      <section
        className="mobile-sun-wall relative min-h-[100dvh] flex flex-col px-8 pt-12 pb-12"
        style={{
          backgroundSize: 'cover',
          backgroundPosition: '36% center',
        }}
      >
        
        {/* Header / Meta */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex justify-between items-start mb-16"
        >
          <div className="flex items-start gap-1">
            <span className="font-heading text-[44px] font-semibold leading-[0.8] tabular-nums">{day}</span>
            <span className="text-[11px] font-bold leading-tight uppercase tracking-wide mt-1">
              {month}<br/>
              {year}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <button onClick={() => setContactOpen(true)} className="text-xs font-bold uppercase tracking-wider border-b border-ink pb-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700">
              {t.nav.contact} <span aria-hidden="true">↗</span>
            </button>
          </div>
        </motion.div>

        {/* Main Title */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="mb-10"
        >
          <RevealHeading as="h1" className="max-w-[250px] text-[52px] sm:text-[60px] leading-[1.04]">Hiên studio</RevealHeading>
        </motion.div>

        {/* Quote & Author */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mb-12 flex-grow flex flex-col items-start"
        >
          <div id="about" className="w-[85%] max-w-[320px] scroll-mt-12">
            <p 
              className="text-[15px] leading-[1.6] text-ink/85 text-justify"
              style={{ textWrap: 'pretty' }}
            >
              '{intro}'
            </p>
            <p className="label-caps mt-6 text-left text-accent-700">
              {t.mobile.architect}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={() => scrollToSection('mobile-projects')} className="border border-accent bg-accent px-5 py-3 font-heading text-sm font-semibold uppercase tracking-[0.04em] text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">
              {t.mobile.viewProjects} <span aria-hidden="true">↗</span>
            </button>
            <button onClick={() => setContactOpen(true)} className="border border-line px-5 py-3 font-heading text-sm font-semibold uppercase tracking-[0.04em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">
              {t.nav.contact}
            </button>
          </div>
        </motion.div>

        {/* Footer Meta */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-auto pt-8"
        >
          <div className="w-16 h-[1.5px] bg-ink/30 mb-5" />
          <div className="flex justify-between items-end">
            <button 
              onClick={() => scrollToSection('mobile-projects')}
              className="text-[10px] font-semibold text-ink/60 leading-tight uppercase tracking-wider text-left hover:opacity-70 transition-opacity"
            >
              {t.mobile.portfolioBy}<br/>
              <span className="text-[11px] font-bold text-ink underline decoration-ink/30 underline-offset-2">Hiên Studio</span>
            </button>
            <a 
              href="https://maps.app.goo.gl/tMetdduMktGKcSf76" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-[10px] font-semibold text-ink/60 leading-tight uppercase tracking-wider text-right hover:opacity-70 transition-opacity"
            >
              {t.mobile.basedIn}<br/>
              <span className="text-[11px] font-bold text-ink underline decoration-ink/30 underline-offset-2">Vietnam</span>
            </a>
          </div>
        </motion.div>

        {/* Scroll indicator - absolute bottom center */}
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 1.5, duration: 1 }}
           className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
           <button onClick={() => scrollToSection('mobile-projects')} className="flex flex-col items-center opacity-40 hover:opacity-100 transition-opacity">
              <span className="text-[9px] uppercase tracking-[0.2em] font-bold mb-2">{t.mobile.scroll}</span>
              <div className="w-[1px] h-8 bg-ink origin-top animate-pulse" />
           </button>
        </motion.div>
      </section>

      {/* ━━━ PROJECTS SECTION ━━━ */}
      <section id="mobile-projects" className="px-6 py-20 bg-paper">
        <div className="mb-12">
          <h2 className="mb-4 text-[36px] leading-[1.05]">{t.nav.projects}</h2>
          <div className="h-px bg-line" />
        </div>

        {error ? <RecoveryMessage onRetry={() => void fetchData()} /> : !isDataLoaded ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/5] bg-stone-200 border border-line mb-3" />
                <div className="h-3 bg-stone-200 w-2/3 mb-1" />
                <div className="h-3 bg-stone-200 w-1/3" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <p className="text-ink/50 text-sm font-medium">{t.mobile.noProjects}</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8">
            {projects.map((project, idx) => {
              const imgProps = getResponsiveImageProps({
                source: project.image,
                aspectRatio: 4 / 5,
                baseWidth: 300,
                sizes: '(max-width: 768px) 50vw, 300px',
                className: 'w-full h-full object-contain',
                alt: project.name,
                loading: idx < 6 ? 'eager' : 'lazy'
              });

              return (
                <motion.div
                  key={project._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: (idx % 3) * 0.1 }}
                >
                  <Link
                    to={projectPath(project)}
                    state={{ returnTo: '/' }}
                    aria-label={`${t.projectDetail.viewDetail}: ${project.name}`}
                    className="group flex flex-col gap-3 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent"
                  >
                  <div className="blueprint project-frame aspect-[4/5]">
                    <ImageReveal className="h-full w-full overflow-hidden bg-surface">
                      {imgProps ? (
                        <img {...imgProps} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-ink/40 text-[11px] font-medium">
                          {t.mobile.noImage}
                        </div>
                      )}
                    </ImageReveal>
                    <BlueprintCorners />
                  </div>
                  <span className="label-caps text-[11px] text-accent-700 tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  <h3 className="-mt-1 text-[17px] leading-[1.1] line-clamp-2">
                    {project.name}
                  </h3>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* ━━━ FOOTER ━━━ */}
      <footer className="px-8 py-16 bg-ink text-paper">
        <div className="mb-12">
          <h2 className="text-[40px] leading-[0.95] mb-6">HIÊN<br/>studio</h2>
          <p className="text-[13px] font-medium text-white/60 max-w-[250px] leading-relaxed">
            {intro.length > 100 ? `${intro.slice(0, 100)}...` : intro}
          </p>
        </div>
        
        <div className="w-full h-[1px] bg-white/10 mb-8" />
        
        <div className="flex flex-col gap-4 text-[13px] font-bold tracking-wide uppercase">
          <a href={`tel:${(settings?.phone || '033 877 7017').replace(/ /g, '')}`} className="flex items-center justify-between py-2 border-b border-white/5">
            <span>{t.contact.phone}</span>
            <span className="text-white/60 font-medium">{settings?.phone || '033 877 7017'}</span>
          </a>
          <a href={`mailto:${settings?.email || 'thaibao95arc@gmail.com'}`} className="flex items-center justify-between py-2 border-b border-white/5">
            <span>Email</span>
            <span className="text-white/60 font-medium lowercase tracking-normal">{settings?.email || 'thaibao95arc@gmail.com'}</span>
          </a>
          <Link to="/services" className="flex items-center justify-between py-2 border-b border-white/5">
            <span>{t.nav.services}</span>
            <span className="text-white/60 font-medium">{t.mobile.viewProcess} →</span>
          </Link>
          <Link to="/shop" className="flex items-center justify-between py-2 border-b border-white/5">
            <span>{t.nav.library}</span>
            <span className="text-white/60 font-medium">{t.mobile.viewProducts} →</span>
          </Link>
        </div>
        
        <div className="mt-16 text-[10px] font-semibold text-white/40 tracking-widest uppercase text-center">
          © {new Date().getFullYear()} HIÊN STUDIO. {t.mobile.rights}
        </div>
      </footer>

      {/* ━━━ CONTACT MODAL ━━━ */}
      <AnimatePresence>
        {contactOpen && (
          <ContactModal variant="centered" onClose={() => setContactOpen(false)} />
        )}
      </AnimatePresence>

    </div>
  );
});
