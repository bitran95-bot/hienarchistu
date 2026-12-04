import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { useTranslation } from '../i18n';
import { useIsMobile } from '../hooks';
import { InlineLoadingIndicator } from './ui/InlineLoadingIndicator';

const ProjectModelCanvas = lazy(() => import('./ProjectModelCanvas'));

export function ProjectModelPanel({ url, name, className = '', fallback }: {
  url: string;
  name: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const ref = useRef<HTMLDivElement>(null);

  // Khung 3D nằm trong cột nội dung có thanh cuộn: lăn chuột thường để cuộn trang,
  // Ctrl + lăn mới phóng to mô hình (chặn sự kiện trước khi tới OrbitControls).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => { if (!event.ctrlKey) event.stopPropagation(); };
    el.addEventListener('wheel', onWheel, { capture: true, passive: true });
    return () => el.removeEventListener('wheel', onWheel, { capture: true });
  }, []);

  return (
    <div ref={ref} role="group" aria-label={`${t.projectDetail.modelOf} ${name}`} className={`relative overflow-hidden bg-white ${className}`}>
      <ErrorBoundary fallback={fallback || <div className="flex h-full items-center justify-center text-sm text-stone-500">{t.projectDetail.modelUnavailable}</div>}>
        <Suspense fallback={<InlineLoadingIndicator className="h-full" />}>
          <ProjectModelCanvas url={url} loadingLabel={t.projectDetail.loadingModel} />
          <p className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium text-stone-600 shadow-sm">
            {isMobile ? t.projectDetail.rotateModelMobile : t.projectDetail.rotateModel}
          </p>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

/**
 * Mô hình 3D đặt dưới phần nội dung dự án. Canvas chỉ được tạo khi khung sắp cuộn tới,
 * để mở dự án không phải chờ tải Three.js và mô hình.
 */
export function ProjectModelSection({ url, name, className = '', style, panelClassName = 'aspect-[4/3] w-full' }: {
  url: string;
  name: string;
  className?: string;
  style?: CSSProperties;
  panelClassName?: string;
}) {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) setNear(true);
    }, { rootMargin: '300px 0px' });
    observer.observe(el);
    return () => observer.disconnect();
  }, [near]);

  return (
    <section ref={ref} className={className} style={style}>
      <h3 className="label-caps mb-3 text-stone-500">{t.projectDetail.modelTitle}</h3>
      <div className="blueprint">
        {near
          ? <ProjectModelPanel url={url} name={name} className={panelClassName} />
          : <div className={`${panelClassName} bg-white`} aria-hidden="true" />}
      </div>
    </section>
  );
}
