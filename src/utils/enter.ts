import type { CSSProperties } from 'react';

/**
 * Độ trễ (và thời lượng, nếu có) cho các lớp `.enter-*` (xem index.css):
 * phần tử xuất hiện lần lượt khi trang mở. Số liệu lấy từ Hiên Site Tuner.
 */
export const enterDelay = (ms: number, durationMs?: number): CSSProperties => ({
  '--d': `${Math.round(ms)}ms`,
  ...(durationMs ? { '--t': `${Math.round(durationMs)}ms` } : {}),
} as CSSProperties);
