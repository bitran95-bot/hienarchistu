import { AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback, memo } from 'react';
import { useEscapeKey } from '../hooks';
import { useStore } from '../store/useStore';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ContactModal } from './ui/ContactModal';
import { AboutSection } from './3d/AboutSection';
import { useTranslation } from '../i18n';
import { Link, useNavigate } from 'react-router-dom';
import { enterDelay } from '../utils/enter';
import { TopbarLogo } from './ui/TopbarLogo';

export const Overlay = memo(function Overlay() {
  const isDarkMode = useStore(state => state.isDarkMode);
  const settings = useStore(state => state.settings);
  const [contactOpen, setContactOpen] = useState(false);
  const [isAboutActive, setIsAboutActive] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Track about section visibility from R3F scroll position
  useEffect(() => {
    const handleAboutVisible = (e: Event) => {
      setIsAboutActive((e as CustomEvent).detail?.visible ?? false);
    };
    window.addEventListener('about-section-visible', handleAboutVisible);
    return () => window.removeEventListener('about-section-visible', handleAboutVisible);
  }, []);

  // Escape key handler cho modals
  const handleClose = useCallback(() => {
    if (contactOpen) setContactOpen(false);
  }, [contactOpen]);

  useEscapeKey(handleClose);

  // removed isMobileScreen state that was causing unused error
  return (
    <>
      {/* Text stays visible while data, the canvas and individual models load. */}
      <div className="pointer-events-none fixed inset-0">
        {/* Câu giới thiệu: chữ 18px, vùng chữ 587px, mép phải lệch ra 47px (Site Tuner) */}
        <div id="hero-desc" className="absolute right-[calc(20%-47px)] top-1/2 -translate-y-1/2" style={{ maxWidth: '587px' }}>
          <p className="enter-right text-[18px] text-stone-800 font-body italic leading-relaxed text-right" style={{ textShadow: '0 0 10px rgba(255,255,255,0.8)', ...enterDelay(500, 750) }}>
            {settings?.heroDescription || t.mobile.introFallback}
          </p>
        </div>
        <AboutSection />
      </div>

      {/* Scroll Progress Indicator */}
      <div style={enterDelay(0, 400)} className={`enter-fade fixed top-0 left-0 w-full h-1 z-[120] transition-opacity duration-300 ${isDarkMode ? 'bg-stone-800' : 'bg-stone-200'} ${contactOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div id="scroll-progress-bar" className="h-full w-full origin-left bg-amber-700 will-change-transform" style={{ transform: 'scaleX(0)' }} />
      </div>

      {/* Logo lớn bắt đầu ở giữa và cuộn về góc */}
      <div 
        id="main-logo"
 className={`fixed left-0 top-0 z-[100] cursor-pointer flex flex-col items-start font-heading font-bold tracking-tighter will-change-transform ${contactOpen ? 'pointer-events-none' : 'pointer-events-auto'}`}
        style={{ 
           // Vị trí do useHeroAnimations điều khiển bằng transform (không đổi top/left mỗi khung hình).
           transform: 'translate3d(25vw, 40vh, 0) translate(-50%, -50%)',
           color: '#1d1f20', 
           textShadow: '2px 10px 15px rgba(0,0,0,0.15)',
           transition: 'color 0.3s ease, opacity 0.3s ease',
           opacity: contactOpen ? 0 : 1,
        }}
        onClick={() => {
           window.dispatchEvent(new CustomEvent('scroll-to-home'));
        }}
        onMouseEnter={(e) => {
           e.currentTarget.style.color = '#a82b2f';
        }}
        onMouseLeave={(e) => {
           e.currentTarget.style.color = '#1d1f20';
        }}
      >
        <div className="enter-mask" style={{ fontSize: 'clamp(50px, 18vw, 176px)', lineHeight: '0.8', paddingLeft: '0px', ...enterDelay(150, 1000) }}>HIÊN</div>
        <div className="enter-mask" style={{ fontSize: 'clamp(50px, 18vw, 176px)', lineHeight: '0.8', paddingLeft: 'clamp(20px, 8vw, 80px)', ...enterDelay(150, 1000) }}>studio</div>
      </div>

      {/* Khi chữ về tới góc, logo dựng lên thay chỗ */}
      <TopbarLogo hidden={contactOpen} onClick={() => window.dispatchEvent(new CustomEvent('scroll-to-home'))} />

      {/* Thanh trên luôn trong suốt: chữ nằm thẳng trên cảnh 3D, có quầng sáng mờ để vẫn đọc rõ
          trên ảnh tường. Không dùng backdrop-blur: lớp làm mờ đè lên canvas WebGL phải vẽ lại mỗi khung hình. */}
      <header
        style={{ ...enterDelay(0, 600), textShadow: isDarkMode ? '0 1px 8px rgba(0,0,0,0.85)' : '0 0 6px rgba(242,242,243,0.95), 0 0 14px rgba(242,242,243,0.8)' }}
        className="enter-down fixed top-0 left-0 w-full px-6 md:px-12 py-5 md:py-6 flex justify-between items-center z-50 pointer-events-none bg-transparent"
      >
        <div className="w-1/3 hidden md:block">
        </div>
        <div className={`pointer-events-auto hidden md:flex items-center justify-center space-x-8 lg:space-x-10 text-sm font-medium w-1/3 ${isDarkMode ? 'text-stone-100' : 'text-ink'}`}>
          <button onClick={() => { navigate('/#about'); window.dispatchEvent(new CustomEvent('scroll-to-about')); }} className={`hover:text-amber-700 transition-colors ${isAboutActive ? 'text-amber-700' : ''}`}>{t.nav.story}</button>
          <Link to="/services" className="hover:text-amber-700 transition-colors">{t.nav.services}</Link>
          <Link to="/projects" className="hover:text-amber-700 transition-colors">{t.nav.projects}</Link>
          <Link to="/shop" className="hover:text-amber-700 transition-colors">{t.nav.library}</Link>
          <button onClick={() => setContactOpen(true)} className="hover:text-amber-700 transition-colors">{t.nav.contact}</button>
        </div>
        <div className="pointer-events-auto w-full md:w-1/3 flex justify-end text-sm text-stone-500">
          <LanguageSwitcher dark={isDarkMode} />
        </div>
      </header>

      {/* CONTACT FULLPAGE */}
      <AnimatePresence>
        {contactOpen && (
          <ContactModal variant="centered" onClose={() => setContactOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
});
