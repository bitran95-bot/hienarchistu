import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { getResponsiveImageProps } from '../utils/image';
import { BlueprintCorners } from './ui/BlueprintCorners';
import type { Project } from '../types';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Ô dự án trong khung trưng bày /projects.
 * Hiệu ứng do hàng (ProjectRow) điều khiển qua variants "hidden" → "show":
 * ô trượt lên, ảnh mở từ dưới lên như kéo màn và thu nhỏ dần về cỡ thật.
 */
export const ProjectTile = memo(function ProjectTile({ project, index, onOpen, onActivate, active, viewLabel, noImageLabel }: {
  project: Project;
  index: number;
  onOpen: (project: Project, opener: HTMLElement) => void;
  onActivate: (project: Project) => void;
  active: boolean;
  viewLabel: string;
  noImageLabel: string;
}) {
  const reduced = useReducedMotion();
  // Hàng đầu chờ 250ms sau khi trang mở; 3 ô lệch nhau 280ms (Site Tuner).
  const delay = (index < 3 ? 0.25 : 0) + (index % 3) * 0.28;
  const number = String(index + 1).padStart(2, '0');
  const imgProps = getResponsiveImageProps({
    source: project.image, aspectRatio: 4 / 5, baseWidth: 800,
    sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 22vw',
    className: 'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04]',
    alt: project.name, loading: index < 3 ? 'eager' : 'lazy',
  });
  const tile = reduced ? undefined : {
    hidden: { opacity: 0, y: 300 },
    show: { opacity: 1, y: 0, transition: { duration: 0.75, delay, ease: EASE } },
  };
  const curtain = reduced ? undefined : {
    hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
    show: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 0.86, delay: delay + 0.15, ease: [0.7, 0, 0.2, 1] as const } },
  };
  const zoom = reduced ? undefined : {
    hidden: { scale: 1.25 },
    show: { scale: 1, transition: { duration: 1.2, delay: delay + 0.15, ease: EASE } },
  };

  return (
    <motion.article
      variants={tile}
      className="group flex cursor-pointer flex-col focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent lg:h-full lg:min-h-0"
      role="button"
      tabIndex={0}
      aria-label={`${viewLabel}: ${project.name}`}
      onMouseEnter={() => onActivate(project)}
      onFocus={() => onActivate(project)}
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
        <span className={`text-[11px] font-medium tabular-nums tracking-[0.08em] transition-colors ${active ? 'text-accent-700' : 'text-ink/55'}`}>{number}</span>
        <h3 className={`text-[15px] lg:text-[12px] leading-[1.2] tracking-[0.03em] transition-colors line-clamp-2 ${active ? 'text-accent-700' : 'text-ink'}`}>{project.name}</h3>
      </div>

      <div className="project-tile-box">
      <div className="blueprint project-frame aspect-[4/5] bg-surface">
        <motion.div className="absolute inset-0 overflow-hidden" variants={curtain}>
          <motion.div className="h-full w-full" variants={zoom}>
            {imgProps ? <img {...imgProps} /> : <div className="flex h-full w-full items-center justify-center text-stone-400">{noImageLabel}</div>}
          </motion.div>
        </motion.div>
        <BlueprintCorners />
      </div>
      </div>

      {/* Màn hình nhỏ: mô tả nằm dưới ảnh (màn lớn hiện ở góc trên bên phải trang) */}
      {project.generalInfo && (
        <p className="mt-4 text-[15px] leading-[1.55] text-ink/80 line-clamp-3 lg:hidden">{project.generalInfo}</p>
      )}
    </motion.article>
  );
});
