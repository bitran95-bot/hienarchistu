import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { OG_IMAGE_URL, pageUrl } from '../config/site';
import { useTranslation } from '../i18n';
import { SubpageNavigation } from '../components/SubpageNavigation';
import { RevealHeading } from '../components/ui/EditorialMotion';
import { ProcessStack } from '../components/services/ProcessStack';
import { stackMetrics } from '../components/services/stackGeometry';
import { BlueprintCorners } from '../components/ui/BlueprintCorners';
import { enterDelay } from '../utils/enter';

export default function ServicesPage() {
  const { t, lang } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const steps = t.servicesPage.steps;

  const stackSteps = steps.map(step => ({ id: step.id, title: step.title, duration: step.duration }));

  // Desktop: cả quy trình nằm gọn trong một màn hình; rê chuột xem nhanh, bấm để chọn.
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const desktopIndex = previewIndex ?? selectedIndex;
  const selectStep = (index: number) => { setSelectedIndex(index); setPreviewIndex(null); };

  // Lăn chuột trong khung quy trình: mỗi nấc lăn chuyển sang giai đoạn kế tiếp / trước đó.
  const screenRef = useRef<HTMLElement>(null);
  const selectedRef = useRef(0);
  useEffect(() => { selectedRef.current = selectedIndex; }, [selectedIndex]);
  useEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    let acc = 0;
    let lockedUntil = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
      // Cho phép cuộn bên trong khung nội dung khi nó còn chỗ để cuộn.
      const panel = (event.target as HTMLElement).closest<HTMLElement>('[data-process-panel]');
      if (panel && panel.scrollHeight - panel.clientHeight > 12) { // bỏ qua phần dấu góc nhô ra
        const atTop = panel.scrollTop <= 0;
        const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1;
        if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) return;
      }
      const next = selectedRef.current + (event.deltaY > 0 ? 1 : -1);
      if (next < 0 || next > steps.length - 1) return; // ở hai đầu: để trang cuộn bình thường
      event.preventDefault();
      const now = performance.now();
      if (now < lockedUntil) return;
      acc += event.deltaY;
      if (Math.abs(acc) < 40) return;
      acc = 0;
      lockedUntil = now + 450;
      selectedRef.current = next;
      setSelectedIndex(next);
      setPreviewIndex(null);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [steps.length]);

  // Ngăn xếp co giãn để đủ 6 lớp lọt trong khung, không cắt.
  const stageRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStage({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const metrics = stackMetrics('full', steps.length);
  const stackScale = Math.min(stage.w / metrics.width, stage.h / metrics.height) || 0;
  const stackWidth = metrics.width * stackScale;

  // Mobile: vuốt ngang trên ngăn xếp để chuyển giai đoạn.
  const [mobileIndex, setMobileIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const goMobile = (index: number) => setMobileIndex(Math.min(steps.length - 1, Math.max(0, index)));

  const renderDetails = (step: typeof steps[number], panelId: string) => (
    <motion.div key={step.id} id={panelId} initial={{ opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : .35 }}>
      <p className="label-caps mb-3 text-process-700">{t.servicesPage.step} {step.id} / {String(steps.length).padStart(2, '0')}</p>
      <h2 className="mb-4 text-[28px] font-serif font-bold leading-[1.05] md:text-[40px]">{step.title}</h2>
      <p className="mb-6 text-base leading-relaxed text-stone-600">{step.summary}</p>
      <p className="mb-6 inline-flex items-baseline gap-2 border-y border-line py-2 text-sm text-stone-600">
        {t.servicesPage.duration}: <strong className="font-heading text-lg font-semibold uppercase tracking-[0.02em] text-ink">{step.duration}</strong>
      </p>
      <div className="grid gap-5">
        {step.details.map(detail => <div key={detail.label}>
          <h3 className="label-caps font-body mb-1.5 text-process-700">{detail.label}</h3>
          <p className="text-[15px] leading-relaxed text-stone-700">{detail.text}</p>
        </div>)}
      </div>
      <div className="mt-6 border-t border-stone-200 pt-5">
        <h3 className="label-caps font-body mb-1.5 text-process-700">{t.servicesPage.deliverable}</h3>
        <p className="font-medium leading-relaxed">{step.deliverable}</p>
      </div>
    </motion.div>
  );

  const progressBar = (active: number) => (
    <div className="mb-8 flex gap-1.5" aria-hidden="true">
      {steps.map((step, i) => <span key={step.id}
        className={`h-[3px] flex-1 transition-colors duration-300 motion-reduce:transition-none ${i < active ? 'bg-ink/60' : i === active ? 'bg-process' : 'bg-ink/15'}`} />)}
    </div>
  );

  return (
    <div className="min-h-screen bg-paper selection:bg-stone-300 text-ink font-sans">
      <Helmet>
        <title>{`${t.servicesPage.title} | Hiên Archi Studio`}</title>
        <meta name="description" content={t.servicesPage.subtitle} />
        <link rel="canonical" href={pageUrl('/services')} />
        <meta property="og:title" content={`${t.servicesPage.title} | Hiên Archi Studio`} />
        <meta property="og:description" content={t.servicesPage.subtitle} />
        <meta property="og:image" content={OG_IMAGE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl('/services')} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${t.servicesPage.title} | Hiên Archi Studio`} />
        <meta name="twitter:description" content={t.servicesPage.subtitle} />
        <meta name="twitter:image" content={OG_IMAGE_URL} />
      </Helmet>

      <SubpageNavigation />

      {/* Desktop: toàn bộ quy trình lọt trong một màn hình (thiết kế cho 1920×1080) */}
      <section ref={screenRef} data-process-screen className="hidden h-[calc(100svh-81px)] min-h-[640px] lg:block">
        <div className="mx-auto flex h-full w-full max-w-[1600px] flex-col px-12">
          <header className="border-b border-stone-200/60 pb-4 pt-5 text-center">
            <RevealHeading as="h1" style={enterDelay(100, 800)} className="text-[44px] leading-[1.02] text-ink xl:text-[50px]">
              {t.servicesPage.stackTitle}
            </RevealHeading>
          </header>
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center gap-12 py-6">
            <div ref={stageRef} className="enter-up flex h-full min-h-0 items-center justify-center" style={enterDelay(250, 700)}>
              <ProcessStack steps={stackSteps} active={desktopIndex} variant="full" stepLabel={t.servicesPage.step}
                className="block h-auto" style={{ width: stackWidth }} onPreview={setPreviewIndex} onSelect={selectStep} />
            </div>
            <div data-process-panel className="enter-left blueprint max-h-full overflow-y-auto bg-paper p-8 xl:p-10" style={enterDelay(400, 700)}>
              <BlueprintCorners />
              {progressBar(desktopIndex)}
              <div aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  {renderDetails(steps[desktopIndex], 'desktop-step-detail')}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile / tablet header */}
      <header className="pt-24 pb-12 px-6 md:px-12 max-w-7xl mx-auto lg:hidden">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="pb-8 border-b border-stone-200/60"
        >
          <span className="label-caps text-process-700 block mb-3">
            {t.servicesPage.step} 01 — 06
          </span>
          <RevealHeading as="h1" className="text-[34px] sm:text-[44px] md:text-[64px] text-ink mb-4 leading-[1.04]">
            {t.servicesPage.title}
          </RevealHeading>
          <p className="text-base sm:text-lg text-stone-600 max-w-2xl font-normal leading-relaxed">
            {t.servicesPage.subtitle}
          </p>
        </motion.div>
      </header>

      <section className="mx-auto max-w-7xl px-6 pb-28 md:px-12 lg:hidden">
        <div className="enter-up mb-10 max-w-3xl text-base leading-relaxed text-stone-600" style={enterDelay(250)}>
          <p>{lang === 'vi' ? 'Từ định hướng kiến trúc, tổ chức không gian đến thiết kế nội thất và hồ sơ kỹ thuật. Phạm vi công việc, sản phẩm bàn giao và tiến độ sẽ được thống nhất theo nhu cầu của từng dự án.' : 'From architectural direction and spatial planning to interiors and technical documentation. Scope, deliverables and schedule are agreed around the needs of each project.'}</p>
        </div>
        {/* Mobile / tablet: ngăn xếp gọn, vuốt ngang để đổi giai đoạn */}
        <div className="lg:hidden">
          <div className="enter-up relative mx-auto max-w-[280px] touch-pan-y select-none" style={enterDelay(350)}
            onTouchStart={event => { const p = event.touches[0]; touchStart.current = { x: p.clientX, y: p.clientY }; }}
            onTouchEnd={event => {
              const start = touchStart.current;
              touchStart.current = null;
              if (!start) return;
              const p = event.changedTouches[0];
              const dx = p.clientX - start.x;
              const dy = p.clientY - start.y;
              if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
              goMobile(mobileIndex + (dx < 0 ? 1 : -1));
            }}>
            <ProcessStack steps={stackSteps} active={mobileIndex} variant="compact" stepLabel={t.servicesPage.step}
              className="h-auto w-full" onSelect={goMobile} />
          </div>
          <p className="label-caps mt-2 text-center text-stone-500">{t.servicesPage.swipeHint}</p>
          <div className="mt-6 flex items-center gap-2">
            <button type="button" onClick={() => goMobile(mobileIndex - 1)} disabled={mobileIndex === 0}
              aria-label={t.servicesPage.prevStep}
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-line disabled:opacity-30">‹</button>
            <div role="tablist" aria-label={t.servicesPage.title} className="grid flex-1 grid-cols-6 gap-1">
              {steps.map((step, i) => <button key={step.id} type="button" role="tab" id={`mobile-step-tab-${step.id}`}
                aria-selected={mobileIndex === i} aria-controls="mobile-step-panel" aria-label={`${step.id} ${step.title}`}
                onClick={() => goMobile(i)}
                className={`h-11 border font-heading text-base font-semibold tabular-nums transition-colors motion-reduce:transition-none ${mobileIndex === i ? 'border-process bg-process text-paper' : i < mobileIndex ? 'border-ink/40 text-ink' : 'border-line text-stone-400'}`}>
                {step.id}
              </button>)}
            </div>
            <button type="button" onClick={() => goMobile(mobileIndex + 1)} disabled={mobileIndex === steps.length - 1}
              aria-label={t.servicesPage.nextStep}
              className="flex h-11 w-11 shrink-0 items-center justify-center border border-line disabled:opacity-30">›</button>
          </div>
          <div role="tabpanel" aria-labelledby={`mobile-step-tab-${steps[mobileIndex].id}`} aria-live="polite" className="mt-8">
            {renderDetails(steps[mobileIndex], 'mobile-step-panel')}
          </div>
        </div>

      </section>

      {/* Back to top button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
            className="fixed bottom-24 md:bottom-8 right-6 w-11 h-11 bg-ink text-white rounded-full shadow-lg flex items-center justify-center z-50 hover:bg-stone-800 transition-colors border border-white/10"
            title={t.nav.backToTop}
            aria-label={t.nav.backToTop}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
