import type { KeyboardEvent } from 'react';

/**
 * Ngăn xếp isometric: mỗi giai đoạn là một lớp vuông nằm nghiêng, icon vẽ phẳng
 * trên mặt lớp. Lớp đang chọn sáng màu xanh thép, các lớp phía trên nhấc lên để lộ nó.
 */

export type StackStep = { id: string; title: string; duration: string };

type Variant = 'full' | 'compact';

const SIZE = 200; // cạnh hình vuông (đơn vị cục bộ)
const HW = SIZE * 0.866; // nửa chiều rộng hình thoi trên màn hình
const HH = SIZE / 2; // nửa chiều cao hình thoi
const THICK = 12; // độ dày lớp
const CX = 460;

const LAYOUT: Record<Variant, { gap: number; lift: number }> = {
  full: { gap: 96, lift: 48 },
  compact: { gap: 38, lift: 84 },
};

// Icon nét mảnh trong ô 24×24, sẽ được "đặt nằm" lên mặt lớp bằng phép chiếu isometric.
const ICONS: Record<string, React.ReactNode> = {
  '01': ( // Khảo sát: kính lúp trên khu đất
    <>
      <circle cx="10" cy="10" r="6.5" />
      <path d="M14.8 14.8 21 21M10 7v6M7 10h6" />
    </>
  ),
  '02': ( // Ý tưởng: compa phác thảo
    <>
      <circle cx="12" cy="4.5" r="1.6" />
      <path d="M11.2 6 6 21M12.8 6 18 21M7.6 16.5Q12 19.5 16.4 16.5" />
    </>
  ),
  '03': ( // Hợp đồng: văn bản có chữ ký
    <>
      <path d="M5 2.5h10l4 4v15H5z M15 2.5v4h4" />
      <path d="M8 9.5h8M8 12.5h8M8 18c1.4-2 2.4-.2 3.4-1.1s1.8.9 4.6.1" />
    </>
  ),
  '04': ( // Phối cảnh 3D: khối hộp
    <path d="M21 7.5 12 2.25 3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
  ),
  '05': ( // Hồ sơ kỹ thuật: ê-ke và thước
    <>
      <path d="M3.5 20.5v-17l17 17z M7 17v-6.2l6.2 6.2z" />
      <path d="M8 20.5v-2M12 20.5v-2M16 20.5v-2" />
    </>
  ),
  '06': ( // Bàn giao & giám sát: ngôi nhà có dấu xác nhận
    <>
      <path d="M2.5 11 12 3.5l9.5 7.5M5 9v11.5h14V9" />
      <path d="m8.8 14.6 2.3 2.3 4.4-4.6" />
    </>
  ),
};

/** Toạ độ y (đơn vị viewBox) của tâm lớp thứ `index` — cho phép số lẻ để cuộn mượt giữa hai lớp. */
export function layerCenterY(variant: Variant, index: number): number {
  const { gap, lift } = LAYOUT[variant];
  return HH + lift + 12 + index * gap;
}

const pts = (...p: Array<[number, number]>) => p.map(([x, y]) => `${x},${y}`).join(' ');

/** Ngắt dòng nhãn thời gian dài thành 2 dòng ở khoảng trắng gần giữa. */
function splitLabel(text: string): string[] {
  if (text.length <= 14) return [text];
  const words = text.split(' ');
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (diff < bestDiff) { bestDiff = diff; best = i; }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

type Props = {
  steps: StackStep[];
  active: number;
  variant: Variant;
  stepLabel: string;
  className?: string;
  /** Rê chuột / focus vào một lớp (null khi rời đi). */
  onPreview?: (index: number | null) => void;
  /** Bấm hoặc Enter trên một lớp. */
  onSelect: (index: number) => void;
};

export function ProcessStack({ steps, active, variant, stepLabel, className, onPreview, onSelect }: Props) {
  const { gap, lift } = LAYOUT[variant];
  const n = steps.length;
  const cy0 = layerCenterY(variant, 0);
  const bottomY = cy0 + (n - 1) * gap + HH + THICK;
  const height = bottomY + 44;
  const viewBox = variant === 'full'
    ? `0 0 ${CX + HW + 16} ${height}`
    : `${CX - HW - 14} 0 ${HW * 2 + 28} ${height}`;

  const onKeyDown = (event: KeyboardEvent<SVGGElement>, i: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(i);
      return;
    }
    const delta = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1
      : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = Math.min(n - 1, Math.max(0, i + delta));
    const svg = event.currentTarget.ownerSVGElement;
    (svg?.querySelector(`[data-layer="${next}"]`) as SVGGElement | null)?.focus();
  };

  // Vẽ từ lớp dưới cùng lên trên để lớp trên che lớp dưới.
  const order = steps.map((_, i) => i).reverse();

  return (
    <svg viewBox={viewBox} className={`process-stack--${variant} ${className ?? ''}`} role="group" aria-label={stepLabel}
      onMouseLeave={() => onPreview?.(null)}>
      <defs>
        <radialGradient id={`stack-shadow-${variant}`}>
          <stop offset="0" stopColor="#1d1f20" stopOpacity=".2" />
          <stop offset="1" stopColor="#1d1f20" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={CX} cy={bottomY + 22} rx={HW * 1.05} ry={26} fill={`url(#stack-shadow-${variant})`} />

      {order.map(i => {
        const step = steps[i];
        const cy = cy0 + i * gap;
        const state = i === active ? 'active' : i < active ? 'done' : 'todo';
        const shift = i < active ? -lift : 0;
        const top: [number, number] = [CX, cy - HH];
        const right: [number, number] = [CX + HW, cy];
        const bottom: [number, number] = [CX, cy + HH];
        const left: [number, number] = [CX - HW, cy];
        const down = (p: [number, number]): [number, number] => [p[0], p[1] + THICK];
        const lines = splitLabel(step.duration);

        return (
          <g key={step.id} data-layer={i} data-state={state} tabIndex={0} role="button"
            aria-pressed={i === active}
            aria-label={`${stepLabel} ${step.id}: ${step.title} (${step.duration})`}
            className={`process-layer process-layer--${state} cursor-pointer outline-none`}
            style={{ transform: `translateY(${shift}px)` }}
            onMouseEnter={() => onPreview?.(i)}
            onFocus={() => onPreview?.(i)}
            onBlur={() => onPreview?.(null)}
            onClick={() => onSelect(i)}
            onKeyDown={event => onKeyDown(event, i)}>
            {/* Nhãn thời gian + đường dẫn tới góc trái của lớp */}
            {variant === 'full' && (
              <g className="process-layer__label" aria-hidden="true">
                <line x1={242} y1={cy} x2={CX - HW - 8} y2={cy} className="process-layer__leader" />
                <circle cx={CX - HW - 4} cy={cy} r={3} className="process-layer__dot" />
                <text x={230} y={cy - (lines.length > 1 ? 24 : 12)} textAnchor="end" className="process-layer__kicker">
                  {stepLabel} {step.id}
                </text>
                {lines.map((line, k) => (
                  <text key={k} x={230} y={cy + 10 + k * 22} textAnchor="end" className="process-layer__duration">{line}</text>
                ))}
              </g>
            )}
            <polygon points={pts(left, bottom, down(bottom), down(left))} className="process-layer__side-l" />
            <polygon points={pts(bottom, right, down(right), down(bottom))} className="process-layer__side-r" />
            <polygon points={pts(top, right, bottom, left)} className="process-layer__top" />
            {/* Icon nằm phẳng trên nửa trước của lớp */}
            <g transform={`translate(${CX} ${cy}) matrix(0.866 0.5 -0.866 0.5 0 0) translate(${SIZE / 4 - 28} ${SIZE / 4 - 28}) scale(2.35)`}
              className="process-layer__icon" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {ICONS[step.id] ?? ICONS['04']}
            </g>
            {/* Số thứ tự nằm phẳng ở nửa sau của lớp */}
            <text transform={`translate(${CX} ${cy}) matrix(0.866 0.5 -0.866 0.5 0 0) translate(${-SIZE / 2 + 16} ${-SIZE / 2 + 34})`}
              className="process-layer__num" aria-hidden="true">{step.id}</text>
          </g>
        );
      })}
    </svg>
  );
}
