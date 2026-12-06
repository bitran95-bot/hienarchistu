import type { CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from '../../i18n';
import { LanguageSwitcher } from '../LanguageSwitcher';

interface MobileNavProps {
  onContactClick: () => void;
  style?: CSSProperties;
  className?: string;
}

/**
 * Thanh điều hướng nổi ở đáy màn hình điện thoại, dùng chung cho trang chủ và các trang con
 * để mọi trang có cùng một chỗ chuyển trang, liên hệ và đổi ngôn ngữ.
 */
export function MobileNav({ onContactClick, style, className = '' }: MobileNavProps) {
  const { t } = useTranslation();
  const { pathname, hash } = useLocation();

  const isActive = (path: string) => pathname === path || (path === '/projects' && pathname.startsWith('/projects/'));
  const linkClass = (active: boolean) =>
    `relative whitespace-nowrap transition-colors hover:text-amber-700 ${active ? 'text-amber-700 after:absolute after:bottom-[-2px] after:left-0 after:h-px after:w-full after:bg-amber-700' : ''}`;

  return (
    <nav
      style={style}
      className={`md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 bg-paper/95 backdrop-blur-md px-4 py-3 sm:px-6 sm:py-3.5 shadow-[0_3px_10px_rgba(43,43,45,0.16)] flex items-center justify-center space-x-3 sm:space-x-4 text-[11px] sm:text-xs font-medium text-stone-700 z-50 pointer-events-auto border border-line max-w-[95vw] overflow-x-auto scrollbar-hide ${className}`}
      aria-label="Mobile navigation"
    >
      <Link
        to="/#about"
        onClick={() => {
          // Đang ở trang chủ với #about sẵn trên URL: router không đổi gì, nên tự cuộn.
          if (pathname === '/' && hash === '#about') document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }}
        className={linkClass(false)}
      >
        {t.nav.story}
      </Link>
      <Link to="/services" className={linkClass(isActive('/services'))}>{t.nav.services}</Link>
      <Link to="/projects" className={linkClass(isActive('/projects'))}>{t.nav.projects}</Link>
      <Link to="/shop" className={linkClass(isActive('/shop'))}>{t.nav.library}</Link>
      <button type="button" onClick={onContactClick} className="whitespace-nowrap transition-colors hover:text-amber-700">{t.nav.contact}</button>
      <LanguageSwitcher />
    </nav>
  );
}
