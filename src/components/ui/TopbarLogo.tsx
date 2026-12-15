import { ROOF_BLOCK, WALL, WORDMARK } from './logoPaths';

// Nét gióng: chạy dư qua các góc như nét vẽ tay, rồi khối nhà mới dựng lên.
const GUIDES = [
  'M0 400V-40', 'M120 400V-40', 'M234 400V-40', 'M512 400V190',
  'M-40 375H552', 'M194 -33L552 262',
];

interface TopbarLogoProps {
  hidden: boolean;
  onClick: () => void;
}

/**
 * Logo trên thanh trên của trang chủ. Chữ "HIÊN studio" thu nhỏ về đúng chỗ này, rồi nhường chỗ cho logo.
 * useHeroAnimations bật/tắt data-docked; toàn bộ chuyển động nằm ở phần .topbar-logo trong index.css.
 */
export function TopbarLogo({ hidden, onClick }: TopbarLogoProps) {
  return (
    <button
      type="button"
      id="topbar-logo"
      className="topbar-logo"
      data-docked="false"
      style={hidden ? { display: 'none' } : undefined}
      onClick={onClick}
      aria-label="Hiên Archi Studio"
    >
      <svg viewBox="0 0 512 451" fill="currentColor" aria-hidden="true">
        <g className="topbar-logo-guides">
          {GUIDES.map(d => <path key={d} d={d} pathLength={1} />)}
        </g>
        <path className="topbar-logo-wall" d={WALL} />
        <path className="topbar-logo-roof" fillRule="evenodd" d={ROOF_BLOCK} />
        <g className="topbar-logo-word"><path d={WORDMARK} transform="translate(0 399)" /></g>
      </svg>
    </button>
  );
}
