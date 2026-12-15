import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useTranslation } from '../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ContactModal } from './ui/ContactModal';
import { MobileNav } from './ui/MobileNav';
import { Logo } from './ui/Logo';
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
      <header style={enterDelay(0, 600)} className="enter-down sticky top-0 z-50 bg-paper border-b border-line">
        <div className="px-6 md:px-12 py-3 md:py-4 flex justify-between items-center w-full">
          {/* Logo (Left) */}
          <div className="w-full md:w-1/3 flex justify-start">
            <Link to="/" className="flex items-center gap-3 group">
              <Logo variant="compact" className="h-10 md:h-12 w-auto text-ink group-hover:text-amber-700 transition-colors" />
            </Link>
          </div>
          
          {/* Menu (Center - Desktop Only) */}
          <nav className="hidden md:flex items-center justify-center space-x-8 lg:space-x-10 text-sm font-medium text-ink w-1/3" aria-label="Main navigation">
            <Link to="/#about" className="hover:text-amber-700 transition-colors">{t.nav.story}</Link>
            <Link to="/services" className={navLinkClass('/services')}>{t.nav.services}</Link>
            <Link to="/projects" className={navLinkClass('/projects')}>{t.nav.projects}</Link>
            <Link to="/shop" className={navLinkClass('/shop')}>{t.nav.library}</Link>
            <button onClick={() => setContactOpen(true)} className="hover:text-amber-700 transition-colors">{t.nav.contact}</button>
          </nav>

          {/* Right Side */}
          <div className="hidden md:flex w-1/3 justify-end text-sm text-stone-500">
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      {/* Floating Bottom Nav for Mobile */}
      <MobileNav onContactClick={() => setContactOpen(true)} style={enterDelay(600, 500)} className="enter-fade" />

      {/* CONTACT FULLPAGE MODAL */}
      <AnimatePresence>
        {contactOpen && (
          <ContactModal variant="split" onClose={() => setContactOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
