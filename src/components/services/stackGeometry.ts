// Hình học dùng chung cho ngăn xếp isometric (ProcessStack) và trang Dịch vụ.

export type Variant = 'full' | 'compact';

export const SIZE = 200; // cạnh hình vuông (đơn vị cục bộ)
export const HW = SIZE * 0.866; // nửa chiều rộng hình thoi trên màn hình
export const HH = SIZE / 2; // nửa chiều cao hình thoi
export const THICK = 12; // độ dày lớp
export const CX = 460;

export const LAYOUT: Record<Variant, { gap: number; lift: number }> = {
  full: { gap: 96, lift: 48 },
  compact: { gap: 38, lift: 84 },
};

/** Kích thước khung vẽ (đơn vị viewBox) để trang có thể canh giữa một lớp bất kỳ. */
export function stackMetrics(variant: Variant, count: number) {
  const { gap, lift } = LAYOUT[variant];
  const cy0 = HH + lift + 12;
  const height = cy0 + (count - 1) * gap + HH + THICK + 44;
  const width = variant === 'full' ? CX + HW + 16 : HW * 2 + 28;
  return { cy0, gap, width, height };
}

