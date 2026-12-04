import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useTranslation } from '../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ContactModal } from './ui/ContactModal';
import { enterDelay } from '../utils/enter';

export function SubpageNavigation() {
  const { t } = useTranslation();
  const [contactOpen, setContactOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (window.location.hash === '#contact') {
      queueMicrotask(() => setContactOpen(true));
    }
  }, []);

  const navLinkClass = (path: string) =>
    `hover:text-amber-700 transition-colors relative ${
      (location.pathname === path || (path === '/projects' && location.pathname.startsWith('/projects/')))
        ? 'text-amber-700 after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-px after:bg-amber-700'
        : ''
    }`;

  return (
    <>
      {/* Header - Desktop */}
      <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-lg border-b border-line">
        <div className="px-6 md:px-12 py-4 md:py-6 flex justify-between items-center w-full">
          {/* Logo (Left) */}
          <div className="w-full md:w-1/3 flex justify-start">
            <Link to="/" className="enter-down flex items-center gap-3 group">
              <div className="font-heading font-semibold uppercase tracking-[0.04em] text-ink leading-none group-hover:text-amber-700 transition-colors">
                <span className="text-2xl">HIÊN</span>
                <span className="text-lg ml-1">studio</span>
              </div>
            </Link>
          </div>
          
          {/* Menu (Center - Desktop Only) */}
          <nav className="hidden md:flex items-center justify-center space-x-8 lg:space-x-10 text-sm font-medium text-ink w-1/3" aria-label="Main navigation">
            <Link to="/#about" className="enter-down hover:text-amber-700 transition-colors" style={enterDelay(60)}>{t.nav.story}</Link>
            <Link to="/services" className={`enter-down ${navLinkClass('/services')}`} style={enterDelay(110)}>{t.nav.services}</Link>
            <Link to="/projects" className={`enter-down ${navLinkClass('/projects')}`} style={enterDelay(160)}>{t.nav.projects}</Link>
            <Link to="/shop" className={`enter-down ${navLinkClass('/shop')}`} style={enterDelay(210)}>{t.nav.library}</Link>
            <button onClick={() => setContactOpen(true)} className="enter-down hover:text-amber-700 transition-colors" style={enterDelay(260)}>{t.nav.contact}</button>
          </nav>

          {/* Right Side */}
          <div className="enter-fade hidden md:flex w-1/3 justify-end text-sm text-stone-500" style={enterDelay(300)}>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Floating Bottom Nav for Mobile */}
      <nav className="enter-fade md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 bg-paper/95 backdrop-blur-md px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_3px_10px_rgba(43,43,45,0.16)] flex items-center justify-center space-x-3 sm:space-x-4 text-[11px] sm:text-xs font-medium text-stone-700 z-50 pointer-events-auto border border-line max-w-[95vw] overflow-x-auto scrollbar-hide" aria-label="Mobile navigation">
        <Link to="/#about" className="hover:text-amber-700 transition-colors whitespace-nowrap">{t.nav.story}</Link>
        <Link to="/services" className={`whitespace-nowrap ${navLinkClass('/services')}`}>{t.nav.services}</Link>
        <Link to="/projects" className={`whitespace-nowrap ${navLinkClass('/projects')}`}>{t.nav.projects}</Link>
        <Link to="/shop" className={`whitespace-nowrap ${navLinkClass('/shop')}`}>{t.nav.library}</Link>
        <button onClick={() => setContactOpen(true)} className="hover:text-amber-700 transition-colors whitespace-nowrap">{t.nav.contact}</button>
        <LanguageSwitcher />
      </nav>

      {/* CONTACT FULLPAGE MODAL */}
      <AnimatePresence>
        {contactOpen && (
          <ContactModal variant="split" onClose={() => setContactOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
