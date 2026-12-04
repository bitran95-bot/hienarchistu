import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { getResponsiveImageProps } from '../utils/image';
import { BlueprintCorners } from './ui/BlueprintCorners';
import type { Project } from '../types';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Ô dự án trên trang /projects.
 * - Lăn chuột: mỗi hàng 3 dự án trượt lên, ảnh mở dần từ dưới lên như tấm màn kéo.
 * - Rê chuột vào ảnh: tên và mô tả ngắn hiện ở góc trên bên phải.
 * - Thiết bị cảm ứng (không có hover): mô tả hiện ngay dưới ảnh.
 */
export const ProjectTile = memo(function ProjectTile({ project, index, onOpen, viewLabel, noImageLabel }: {
  project: Project;
  index: number;
  onOpen: (project: Project, opener: HTMLElement) => void;
  viewLabel: string;
  noImageLabel: string;
}) {
  const reduced = useReducedMotion();
  const column = index % 3;
  const delay = column * 0.14;
  const number = String(index + 1).padStart(2, '0');
  const imgProps = getResponsiveImageProps({
    source: project.image, aspectRatio: 4 / 5, baseWidth: 800,
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
    className: 'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]',
    alt: project.name, loading: index < 3 ? 'eager' : 'lazy',
  });
  const tile = {
    hidden: { opacity: 0, y: 110 },
    show: { opacity: 1, y: 0, transition: { duration: 0.95, delay, ease: EASE } },
  };
  // Ảnh mở từ dưới lên như kéo màn, đồng thời thu nhỏ dần về kích thước thật.
  const curtain = {
    hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
    show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.15, delay: delay + 0.15, ease: [0.7, 0, 0.2, 1] as const } },
  };
  const zoom = {
    hidden: { scale: 1.25 },
    show: { scale: 1, transition: { duration: 1.6, delay: delay + 0.15, ease: EASE } },
  };

  return (
    <motion.article
      variants={tile}
      initial={reduced ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      className="group flex cursor-pointer flex-col focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent"
      role="button"
      tabIndex={0}
      aria-label={`${viewLabel}: ${project.name}`}
      onClick={event => onOpen(project, event.currentTarget)}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(project, event.currentTarget);
        }
      }}
    >
      {/* Số thứ tự + tên phía trên ảnh */}
      <div className="mb-4 flex min-h-[3.25rem] flex-col gap-1.5">
        <span className="text-[11px] font-medium tabular-nums tracking-[0.08em] text-ink/55">{number}</span>
        <h3 className="text-[17px] leading-[1.15] tracking-[0.03em] text-ink transition-colors group-hover:text-accent-700">{project.name}</h3>
      </div>

      <div className="blueprint project-frame aspect-[4/5] bg-surface">
        <motion.div
          className="absolute inset-0 overflow-hidden"
          variants={curtain}
        >
          <motion.div
            className="h-full w-full"
            variants={zoom}
          >
            {imgProps ? <img {...imgProps} /> : <div className="flex h-full w-full items-center justify-center text-stone-400">{noImageLabel}</div>}
          </motion.div>

          {/* Tên + mô tả ngắn ở góc trên bên phải, chỉ với thiết bị có chuột */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 hidden w-[min(78%,19rem)] translate-x-3 -translate-y-3 bg-paper/95 p-4 opacity-0 shadow-[0_12px_32px_rgba(43,43,45,0.22)] backdrop-blur-sm transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:hover)]:block"
          >
            <span className="label-caps block text-[11px] text-accent-700 tabular-nums">{number}</span>
            <span className="mt-1.5 block font-heading text-[22px] font-semibold uppercase leading-[1.05] tracking-[0.02em] text-ink">{project.name}</span>
            {project.generalInfo && <span className="mt-2 block text-[14px] leading-[1.5] text-ink/80 line-clamp-4">{project.generalInfo}</span>}
            <span className="mt-3 block font-heading text-[13px] font-semibold uppercase tracking-[0.06em] text-accent">{viewLabel} →</span>
          </div>
        </motion.div>
        <BlueprintCorners />
      </div>

      {/* Màn hình cảm ứng: mô tả nằm dưới ảnh */}
      {project.generalInfo && (
        <p className="mt-4 text-[15px] leading-[1.55] text-ink/80 line-clamp-3 [@media(hover:hover)]:hidden">{project.generalInfo}</p>
      )}
    </motion.article>
  );
});
