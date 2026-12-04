import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion, useScroll, useMotionValueEvent, useTransform } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { OG_IMAGE_URL, pageUrl } from '../config/site';
import { Link } from 'react-router-dom';
import { useTranslation } from '../i18n';
import { SubpageNavigation } from '../components/SubpageNavigation';
import { RevealHeading } from '../components/ui/EditorialMotion';
import { ContactModal } from '../components/ui/ContactModal';
import { ProcessStack } from '../components/services/ProcessStack';
import { CX, HW, stackMetrics } from '../components/services/stackGeometry';
import { BlueprintCorners } from '../components/ui/BlueprintCorners';

export default function ServicesPage() {
  const { t, lang } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [contactOpen, setContactOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const steps = t.servicesPage.steps;

  const stackSteps = steps.map(step => ({ id: step.id, title: step.title, duration: step.duration }));

  // Desktop: cuộn trong một khối dính (sticky); mỗi giai đoạn chiếm một đoạn cuộn.
  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: scrollTrackRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', value => {
    setScrollIndex(Math.min(steps.length - 1, Math.max(0, Math.floor(value * steps.length))));
  });
  const desktopIndex = previewIndex ?? scrollIndex;

  // Cả ngăn xếp trượt theo tiến độ cuộn để lớp đang xem luôn nằm giữa khung nhìn.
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
  const stackWidth = Math.min(stage.w, 640);
  const stackScale = stackWidth / metrics.width;
  const stackY = useTransform(scrollYProgress, value => {
    const focus = Math.min(steps.length - 1, Math.max(0, value * steps.length - 0.5));
    return stage.h / 2 - (metrics.cy0 + focus * metrics.gap) * stackScale;
  });

  const scrollToStep = (index: number) => {
    const track = scrollTrackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const distance = rect.height - window.innerHeight;
    const top = window.scrollY + rect.top + distance * ((index + 0.5) / steps.length);
    setPreviewIndex(null);
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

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
        className={`h-[3px] flex-1 transition-colors duration-300 motion-reduce:transition-none ${i < active ? 'bg-ink/60' : i === active ? 'bg-process' : 'bg-ink/10'}`} />)}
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

      {/* Desktop: toàn bộ màn hình đầu được ghim từ đầu trang; cuộn chuột chỉ làm các lớp trượt,
          tiêu đề và khung nội dung đứng yên. */}
      <div ref={scrollTrackRef} data-process-track className="relative hidden lg:block" style={{ height: `${100 + (steps.length - 1) * 55}vh` }}>
        <div className="sticky top-0 flex h-screen flex-col pt-[81px]">
          <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col px-12">
            <header className="border-b border-stone-200/60 pb-5 pt-6">
              <span className="label-caps mb-2 block text-process-700">{t.servicesPage.step} 01 — 06</span>
              <RevealHeading as="h1" className="mb-2 text-[44px] leading-[1.04] text-ink xl:text-[52px]">
                {t.servicesPage.title}
              </RevealHeading>
              <p className="max-w-2xl text-base leading-relaxed text-stone-600">{t.servicesPage.subtitle}</p>
            </header>
            <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-12 py-6">
              <div ref={stageRef} className="relative h-full">
                {/* Chỉ các tấm trượt theo cuộn; nhãn thời gian đứng yên ở giữa, chỉ vào tấm đang xem */}
                <div className="process-stage absolute inset-0 overflow-hidden">
                  <motion.div className="absolute left-0 top-0" style={{ y: stackY, width: stackWidth }}>
                    <ProcessStack steps={stackSteps} active={desktopIndex} variant="full" stepLabel={t.servicesPage.step} labels={false}
                      className="block h-auto w-full" onPreview={setPreviewIndex} onSelect={scrollToStep} />
                  </motion.div>
                </div>
                <div aria-hidden="true" className="pointer-events-none absolute left-0 top-1/2 flex -translate-y-1/2 items-center"
                  style={{ width: (CX - HW - 4) * stackScale }}>
                  <div className="flex-1 text-right">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div key={steps[desktopIndex].id} initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }} transition={{ duration: reducedMotion ? 0 : .25 }}>
                        <p className="label-caps text-process-700">{t.servicesPage.step} {steps[desktopIndex].id}</p>
                        <p className="ml-auto max-w-[11ch] font-heading text-2xl font-semibold uppercase leading-[1.05] tracking-[0.02em] xl:text-[28px]">{steps[desktopIndex].duration}</p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <span className="ml-4 h-px w-24 border-t border-dashed border-process" />
                  <span className="h-1.5 w-1.5 rounded-full bg-process" />
                </div>
              </div>
              <div className="blueprint max-h-full overflow-y-auto bg-paper p-8 xl:p-10">
                <BlueprintCorners />
                {progressBar(desktopIndex)}
                <div aria-live="polite">
                  <AnimatePresence mode="wait" initial={false}>
                    {renderDetails(steps[desktopIndex], 'desktop-step-detail')}
                  </AnimatePresence>
                </div>
                <p className="label-caps mt-8 text-stone-400">{t.servicesPage.scrollHint}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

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

      <section className="mx-auto max-w-7xl px-6 pb-12 md:px-12 lg:pt-16">
        <div className="mb-10 max-w-3xl text-base leading-relaxed text-stone-600 lg:mb-0">
          <p>{lang === 'vi' ? 'Từ định hướng kiến trúc, tổ chức không gian đến thiết kế nội thất và hồ sơ kỹ thuật. Phạm vi công việc, sản phẩm bàn giao và tiến độ sẽ được thống nhất theo nhu cầu của từng dự án.' : 'From architectural direction and spatial planning to interiors and technical documentation. Scope, deliverables and schedule are agreed around the needs of each project.'}</p>
        </div>
        {/* Mobile / tablet: ngăn xếp gọn, vuốt ngang để đổi giai đoạn */}
        <div className="lg:hidden">
          <div className="relative mx-auto max-w-[280px] touch-pan-y select-none"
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

      {/* Minimalist Philosophy Statement (Font chữ ngay ngắn, tối giản) */}
      <section className="py-20 px-6 md:px-12 max-w-4xl mx-auto border-t border-stone-200/60 text-center">
        <h3 className="label-caps font-body text-accent-700 mb-6">
          {lang === 'vi' ? 'Triết lý đồng hành' : 'Our approach'}
        </h3>
        <p className="text-xl sm:text-2xl font-sans font-normal text-ink leading-relaxed max-w-3xl mx-auto">
          {lang === 'vi' ? 'Quy trình thiết kế là hành trình thấu hiểu và kiến tạo không gian sống bền vững, thích ứng với tự nhiên và tôn trọng bản sắc của gia chủ.' : 'Design begins with understanding people: creating lasting spaces that respond to nature and reflect the identity of those who live in them.'}
        </p>
      </section>

      {/* Minimalist CTA Section */}
      <section className="pt-20 pb-28 md:pb-20 px-6 md:px-12 bg-ink text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl md:text-4xl tracking-[0.02em] mb-4 leading-tight">
            {t.servicesPage.ctaTitle}
          </h2>
          <p className="text-stone-400 text-base sm:text-lg mb-10 font-sans font-normal leading-relaxed">
            {t.servicesPage.ctaDesc}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setContactOpen(true)}
              className="w-full sm:w-auto px-8 py-3.5 bg-paper hover:bg-stone-200 text-ink font-heading font-semibold uppercase text-sm tracking-[0.04em] transition-all duration-300"
            >
              {t.servicesPage.ctaButton}
            </button>
            <Link
              to="/projects"
              className="w-full sm:w-auto px-8 py-3.5 bg-transparent hover:bg-white/10 text-white font-heading font-semibold uppercase text-sm tracking-[0.04em] border border-white/20 transition-all duration-300"
            >
              {t.servicesPage.exploreProjects}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 bg-stone-950 border-t border-white/5 text-stone-500 text-center text-xs">
        <p>© {new Date().getFullYear()} Hiên Archi Studio. All rights reserved.</p>
      </footer>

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

      {/* Contact Modal */}
      <AnimatePresence>
        {contactOpen && <ContactModal variant="centered" onClose={() => setContactOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
