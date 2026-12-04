import type { CSSProperties } from 'react';

/** Độ trễ cho các lớp `.enter-*` (xem index.css): phần tử xuất hiện lần lượt khi trang mở. */
export const enterDelay = (ms: number): CSSProperties => ({ '--d': `${Math.round(ms)}ms` } as CSSProperties);
