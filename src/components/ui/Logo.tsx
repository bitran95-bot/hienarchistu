import { MARK, TAILS, WORDMARK } from './logoPaths';

/**
 * Logo Hiên Archi Studio (Bảo thiết kế, 12/2026).
 * Dùng currentColor nên đổi màu theo chữ xung quanh; chữ IÊN là lỗ khoét thật, nhìn xuyên xuống nền.
 * - full: đủ nét đuôi ở các góc, dùng khi logo rộng từ khoảng 130px.
 * - compact: bỏ nét đuôi (quá mảnh ở cỡ nhỏ), dùng cho thanh trên và chân trang.
 */
interface LogoProps {
  variant?: 'full' | 'compact';
  className?: string;
}

export function Logo({ variant = 'full', className }: LogoProps) {
  const full = variant === 'full';
  return (
    <svg
      role="img"
      aria-label="Hiên Archi Studio"
      viewBox={full ? '-21 -21 554 482' : '0 0 512 451'}
      fill="currentColor"
      className={className}
    >
      <path fillRule="evenodd" d={MARK} />
      {full && <path d={TAILS} />}
      <path d={WORDMARK} transform={`translate(0 ${full ? 409 : 399})`} />
    </svg>
  );
}
