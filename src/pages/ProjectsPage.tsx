import { useEffect, useState, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { OG_IMAGE_URL, pageUrl } from '../config/site';

import { useStore } from '../store/useStore';
import { urlFor } from '../sanityClient';
import { getResponsiveImageProps } from '../utils/image';
import { getYoutubeEmbedUrl } from '../utils/youtube';
import { projectPath, projectSlug } from '../utils/projectSlug';
import { projectMediaKeys, projectMediaPath } from '../utils/projectMedia';
import { useEscapeKey, useProjectImages, useIsMobile } from '../hooks';
import { useTranslation } from '../i18n';
import type { Project } from '../types';
import { SubpageNavigation } from '../components/SubpageNavigation';
import { DesktopProjectViewer } from '../components/DesktopProjectViewer';
import { ProjectModelPanel } from '../components/ProjectModelPanel';
import { ProjectShareLink } from '../components/ProjectShareLink';
import { RevealHeading, MediaTransition } from '../components/ui/EditorialMotion';
import { ProjectTile } from '../components/ProjectTile';
import { ProjectContact } from '../components/ProjectContact';
import { RecoveryMessage } from '../components/ui/RecoveryMessage';
import { FullscreenImageOverlay, ProjectCardSkeleton } from '../components/ui';
const PdfPageMedia = lazy(() => import('../components/PdfPageMedia'));

export default function ProjectsPage() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { projects, isDataLoaded, fetchData, error } = useStore();
  const selectedProject = slug ? projects.find(project => projectSlug(project) === slug) || null : null;
  const [expandedMedia, setExpandedMedia] = useState<{ locationKey: string; image: string } | null>(null);
  const fullscreenImage = expandedMedia?.locationKey === location.key ? expandedMedia.image : null;
  const [mediaDirection, setMediaDirection] = useState(1);
  const [pdfPageInfo, setPdfPageInfo] = useState<{ projectId: string; count: number } | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showBackToTop, setShowBackToTop] = useState(false);
  const isMobile = useIsMobile();
  const projectOpenerRef = useRef<HTMLElement | null>(null);

  const openProject = (project: Project, opener: HTMLElement) => {
    opener.focus();
    projectOpenerRef.current = opener;
    navigate(projectPath(project));
  };
  const closeProject = useCallback(() => {
    const source = location.state as { returnTo?: string } | null;
    navigate(source?.returnTo === '/' ? '/' : '/projects', { replace: true });
    requestAnimationFrame(() => projectOpenerRef.current?.focus());
  }, [location.state, navigate]);

  // Back to top visibility
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);



  // Khung trưng bày: mỗi "trang" là một hàng 3 dự án
  const reduceMotion = useReducedMotion();
  const isDesktop = !useIsMobile(1024);
  const showcase = viewMode === 'grid';
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [currentRow, setCurrentRow] = useState(0);
  const [hoveredId, setActiveProjectId] = useState<string | null>(null);
  const rows = useMemo(() => {
    const out: Project[][] = [];
    for (let i = 0; i < projects.length; i += 3) out.push(projects.slice(i, i + 3));
    return out;
  }, [projects]);
  const rowCount = rows.length;
  const activateProject = useCallback((project: Project) => setActiveProjectId(project._id), []);
  const activeProject = projects.find(project => project._id === hoveredId) || rows[currentRow]?.[0] || null;
  const updateRow = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientHeight) return;
    const row = Math.round(el.scrollTop / el.clientHeight);
    if (row !== currentRow) { setCurrentRow(row); setActiveProjectId(null); }
  };
  // Lăn chuột ở bất kỳ đâu ngoài khung cũng đẩy khung sang hàng kế tiếp.
  const wheelLock = useRef(0);
  const forwardWheel = (event: React.WheelEvent) => {
    const el = scrollerRef.current;
    if (!el || el.contains(event.target as Node) || Math.abs(event.deltaY) < 4) return;
    const now = Date.now();
    if (now - wheelLock.current < 650) return;
    wheelLock.current = now;
    el.scrollBy({ top: Math.sign(event.deltaY) * el.clientHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  // Project images (shared hook)
  const projectImages = useProjectImages(selectedProject);
  const pdfCountLoaded = pdfPageInfo?.projectId === selectedProject?._id;
  const pdfPageCount = pdfCountLoaded ? pdfPageInfo?.count || 1 : 1;
  const mediaKeys = selectedProject ? projectMediaKeys(selectedProject, projectImages.length, pdfPageCount) : [];
  const galleryKeys = mediaKeys.filter(key => key !== 'model');
  const navigationKeys = isMobile ? galleryKeys : mediaKeys;
  const requestedMedia = new URLSearchParams(location.search).get('media');
  const pendingPdfPage = requestedMedia?.match(/^pdf-([1-9]\d*)$/);
  const isPendingPdfPage = Boolean(selectedProject?.pdfFileUrl && !pdfCountLoaded && pendingPdfPage);
  const defaultMedia = (isMobile ? galleryKeys[0] : mediaKeys[0]) || mediaKeys[0] || null;
  const activeMedia = requestedMedia && (mediaKeys.includes(requestedMedia) || isPendingPdfPage)
    ? requestedMedia : defaultMedia;
  const activeImageIndex = activeMedia?.startsWith('image-') ? Number(activeMedia.slice(6)) - 1 : -1;
  const showingPdf = activeMedia?.startsWith('pdf-') || false;
  const showMobileModel = activeMedia === 'model';
  const mediaCount = navigationKeys.length;
  const navigateMedia = (mediaKey: string) => {
    if (!selectedProject || mediaKey === activeMedia && requestedMedia === mediaKey) return;
    navigate(projectMediaPath(selectedProject, mediaKey), { state: location.state });
  };
  const moveMedia = (direction: -1 | 1) => {
    if (!navigationKeys.length) return;
    setMediaDirection(direction);
    const index = navigationKeys.indexOf(activeMedia || '');
    navigateMedia(navigationKeys[(index + direction + navigationKeys.length) % navigationKeys.length]);
  };
  const updatePdfPageCount = (count: number) => {
    if (selectedProject) setPdfPageInfo({ projectId: selectedProject._id, count });
  };
  const metaTitle = `${selectedProject?.name || t.projectsPage.title} | Hiên Archi Studio`;
  const metaDescription = selectedProject?.generalInfo?.replace(/\s+/g, ' ').trim().slice(0, 160) || t.projectsPage.subtitle;
  const metaUrl = pageUrl(selectedProject ? projectPath(selectedProject) : '/projects');
  const metaImage = projectImages[0]
    ? getResponsiveImageProps({ source: projectImages[0], aspectRatio: 1200 / 630, baseWidth: 1200 })?.src || OG_IMAGE_URL
    : OG_IMAGE_URL;

  useEffect(() => {
    if (!selectedProject || !requestedMedia || requestedMedia === activeMedia) return;
    navigate(projectPath(selectedProject), { replace: true, state: location.state });
  }, [selectedProject, requestedMedia, activeMedia, navigate, location.state]);

  // Helper cho Youtube URL (shared utility)

  useEffect(() => {
    if (!isDataLoaded) {
      fetchData();
    }
  }, [fetchData, isDataLoaded]);

  // Handle escape key to close modal or fullscreen image
  const handleEscape = useCallback(() => {
    if (fullscreenImage) setExpandedMedia(null);
    else if (slug) closeProject();
  }, [fullscreenImage, slug, closeProject]);
  useEscapeKey(handleEscape);

  return (
    <div className="min-h-screen bg-paper selection:bg-stone-300">
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={metaUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:image" content={metaImage} />
        <meta property="og:type" content={selectedProject ? 'article' : 'website'} />
        <meta property="og:url" content={metaUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={metaImage} />
      </Helmet>

      <div className={showcase ? 'lg:flex lg:h-[100dvh] lg:flex-col lg:overflow-hidden' : ''}>
      <SubpageNavigation />

      <main
        onWheel={showcase && isDesktop ? forwardWheel : undefined}
        className={`px-4 md:px-8 ${showcase ? 'lg:min-h-0 lg:flex-1' : ''}`}
      >
        <div className={`mx-auto grid max-w-[1600px] grid-cols-1 pt-10 pb-24 md:pt-14 lg:grid-cols-12 lg:gap-x-8 lg:pt-10 ${showcase ? 'lg:h-full lg:grid-rows-[auto_minmax(0,1fr)] lg:pb-8' : ''}`}>
          {/* Tiêu đề lớn + số dự án */}
          <div className="flex items-start gap-2 md:gap-3 lg:col-span-7">
            <RevealHeading as="h1" className="text-[64px] leading-[0.9] text-ink sm:text-[88px] lg:text-[clamp(96px,9vw,152px)]">
              {t.nav.projects}
            </RevealHeading>
            {isDataLoaded && projects.length > 0 && (
              <sup className="mt-1 font-heading text-lg font-medium tabular-nums text-ink/70 md:mt-3 md:text-2xl" aria-label={`${projects.length} ${t.nav.projects}`}>
                ({projects.length})
              </sup>
            )}
          </div>

          {/* Câu giới thiệu + mô tả dự án đang trỏ chuột (góc trên bên phải) */}
          <div className="mt-6 lg:col-span-4 lg:col-start-9 lg:mt-3">
            <p className="text-[17px] leading-[1.45] text-ink/85 md:text-[19px]">
              {t.projectsPage.subtitle}
            </p>
            {showcase && (
              <div className="relative mt-6 hidden min-h-[11rem] border-t border-line pt-5 lg:block" aria-live="polite">
                <AnimatePresence mode="wait">
                  {activeProject && (
                    <motion.div
                      key={activeProject._id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <span className="label-caps block text-[11px] text-accent-700 tabular-nums">
                        {String(projects.indexOf(activeProject) + 1).padStart(2, '0')}
                      </span>
                      <p className="mt-1.5 font-heading text-[26px] font-semibold uppercase leading-[1.05] tracking-[0.02em] text-ink">{activeProject.name}</p>
                      {activeProject.generalInfo && (
                        <p className="mt-2 text-[15px] leading-[1.55] text-ink/80 line-clamp-4">{activeProject.generalInfo}</p>
                      )}
                      <button
                        type="button"
                        onClick={(event) => openProject(activeProject, event.currentTarget)}
                        className="motion-link mt-3 font-heading text-[13px] font-semibold uppercase tracking-[0.06em] text-accent hover:text-accent-700"
                      >
                        <span>{t.projectDetail.viewDetail} →</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Góc dưới bên trái: vị trí đang xem + chuyển Lưới/Danh sách */}
          <div className="mt-8 flex items-center justify-between gap-4 lg:col-span-2 lg:row-start-2 lg:mt-8 lg:flex-col lg:items-start lg:justify-end">
            {showcase && rowCount > 1 && (
              <span className="label-caps hidden text-[12px] tabular-nums text-ink/60 lg:block">
                {String(currentRow * 3 + 1).padStart(2, '0')}–{String(Math.min(currentRow * 3 + 3, projects.length)).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
            )}
            <div className="flex items-center border border-line">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-amber-700 text-white' : 'text-stone-400 hover:text-stone-600'}`}
                title="Lưới"
                aria-pressed={viewMode === 'grid'}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                  <rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/>
                  <rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/>
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 border-l border-line transition-colors ${viewMode === 'list' ? 'bg-amber-700 text-white' : 'text-stone-400 hover:text-stone-600'}`}
                title="Danh sách"
                aria-pressed={viewMode === 'list'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
                  <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Khung trưng bày: luôn 3 dự án, chỉ nội dung bên trong trượt */}
          <section className="mt-8 min-h-0 lg:col-span-9 lg:col-start-3 lg:row-start-2 lg:mt-8" aria-label={t.nav.projects}>
          {error ? <RecoveryMessage onRetry={() => void fetchData()} /> : !isDataLoaded ? (
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {[1,2,3].map(i => (
                <div key={i}>
                  <ProjectCardSkeleton />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-24">
              <h3 className="text-xl text-stone-500 mb-2">{t.projectsPage.noProjects}</h3>
            </div>
          ) : viewMode === 'grid' ? (
            <div
              ref={scrollerRef}
              onScroll={updateRow}
              className="lg:h-full lg:snap-y lg:snap-mandatory lg:overflow-y-auto lg:overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {rows.map((row, rowIndex) => (
                <motion.div
                  key={rowIndex}
                  initial={reduceMotion ? false : 'hidden'}
                  whileInView="show"
                  viewport={{ root: isDesktop ? scrollerRef : undefined, amount: isDesktop ? 0.55 : 0.15, once: !isDesktop }}
                  className="mb-14 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:mb-0 lg:h-full lg:snap-start lg:grid-cols-3 lg:gap-x-8 lg:pt-3 lg:pb-3"
                >
                  {row.map((project, col) => (
                    <ProjectTile
                      key={project._id}
                      project={project}
                      index={rowIndex * 3 + col}
                      onOpen={openProject}
                      onActivate={activateProject}
                      active={showcase && isDesktop && activeProject?._id === project._id}
                      viewLabel={t.projectDetail.viewDetail}
                      noImageLabel={t.projectDetail.noImage}
                    />
                  ))}
                </motion.div>
              ))}
            </div>
          ) : (
            /* List view */
            <motion.div layout className="flex flex-col divide-y divide-line border-y border-line">
              <AnimatePresence mode="popLayout">
              {projects.map((project, idx) => {
                const imgProps = getResponsiveImageProps({
                  source: project.image, aspectRatio: 4/3, baseWidth: 300,
                  sizes: '120px',
                  className: 'w-full h-full object-cover',
                  alt: project.name, loading: 'lazy'
                });
                return (
                  <motion.div
                    key={project._id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="group flex items-center gap-5 py-5 cursor-pointer hover:bg-ink/[0.04] px-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700"
                    role="button"
                    tabIndex={0}
                    aria-label={`${t.projectDetail.viewDetail}: ${project.name}`}
                    onClick={(event) => openProject(project, event.currentTarget)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        openProject(project, event.currentTarget);
                      }
                    }}
                  >
                    <div className="shrink-0 w-24 h-[72px] aspect-[4/3] bg-surface border border-line overflow-hidden">
                      {imgProps ? <img {...imgProps} /> : <div className="w-full h-full bg-stone-200" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[22px] leading-[1.1] text-ink group-hover:text-accent-700 transition-colors truncate">{project.name}</h3>
                      {project.generalInfo && <p className="text-sm text-stone-500 line-clamp-2 mt-1">{project.generalInfo}</p>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-amber-700 text-sm font-medium opacity-100 transition-opacity">{t.projectDetail.viewDetail} →</span>
                    </div>
                  </motion.div>
                );
              })}
              </AnimatePresence>
            </motion.div>
          )}
          </section>
        </div>
      </main>
      </div>

      {/* Back to Top */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
            className="fixed bottom-6 right-6 w-12 h-12 bg-ink text-paper border border-ink flex items-center justify-center z-50 hover:bg-amber-700 transition-colors"
            title={t.nav.backToTop}
            aria-label={t.nav.backToTop}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7"/></svg>
          </motion.button>
        )}
      </AnimatePresence>



      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject && (isMobile ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm"
              onClick={closeProject}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              role="dialog"
              aria-modal="true"
              aria-label={selectedProject.name}
              onKeyDown={(event) => {
                if (event.key !== 'Tab') return;
                const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                  event.preventDefault();
                  last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                  event.preventDefault();
                  first?.focus();
                }
              }}
              className="relative flex h-[100dvh] w-full flex-col overflow-y-auto overscroll-contain bg-paper shadow-2xl"
            >
              <button 
                autoFocus
                onClick={closeProject}
                aria-label={t.contact.close}
                className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-white/80 backdrop-blur hover:bg-stone-100 rounded-full text-stone-600 transition-colors shadow-sm"
              >
                ✕
              </button>

              {/* Left Side: Content */}
              <div className="order-2 w-full p-6 pb-16">
                <RevealHeading className="text-4xl md:text-5xl font-heading font-bold text-ink mb-8 border-b border-stone-200 pb-6">
                  {selectedProject.name}
                </RevealHeading>
                <ProjectShareLink key={projectPath(selectedProject)} project={selectedProject} mediaKey={activeMedia} className="mb-8 inline-block text-sm font-semibold text-amber-800 underline underline-offset-4" />

                <ProjectContact key={selectedProject._id} name={selectedProject.name} />

                {selectedProject.generalInfo && (
                  <div className="mb-10">
                    <h4 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-3">{t.projectDetail.generalInfo}</h4>
                    <p className="text-lg text-stone-600 whitespace-pre-wrap leading-relaxed">{selectedProject.generalInfo}</p>
                  </div>
                )}

                {selectedProject.content && (
                  <div className="mb-12">
                    <h4 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4">{t.projectDetail.story}</h4>
                    <p className="text-stone-700 whitespace-pre-wrap leading-[2.5] font-handwriting text-lg">{selectedProject.content}</p>
                  </div>
                )}

                {selectedProject.youtubeLink && (
                  <div className="mt-10 pb-10">
                    <h4 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-4">{t.projectDetail.video}</h4>
                    <div className="aspect-video w-full rounded-xl overflow-hidden shadow-md">
                      <iframe 
                        className="w-full h-full"
                        src={getYoutubeEmbedUrl(selectedProject.youtubeLink)}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Side: Slideshow / PDF Viewer */}
              <div className="relative order-1 w-full shrink-0 bg-stone-100 px-4 pb-4 pt-16">
                {selectedProject.modelFileUrl && (
                  <button
                    onClick={() => navigateMedia(showMobileModel ? galleryKeys[0] || 'model' : 'model')}
                    className="absolute left-6 top-6 z-10 rounded-full bg-white px-4 py-2 text-xs font-bold text-stone-800 shadow-sm"
                  >
                    {showMobileModel ? t.projectDetail.viewPhotos : t.projectDetail.viewModel}
                  </button>
                )}
                {showMobileModel && selectedProject.modelFileUrl ? (
                  <ProjectModelPanel
                    url={selectedProject.modelFileUrl}
                    name={selectedProject.name}
                    className="h-[min(74dvh,720px)] w-full"
                    fallback={selectedProject.image?.asset ? <img src={urlFor(selectedProject.image).width(1000).auto('format').url()} alt={selectedProject.name} className="h-full w-full object-contain" /> : undefined}
                  />
                ) : mediaCount > 0 ? (
                  <>
                    <MediaTransition key={`${selectedProject._id}-${showingPdf ? 'pdf' : activeMedia}`} direction={mediaDirection} className="relative h-[min(74dvh,720px)] w-full overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
                      {showingPdf && selectedProject.pdfFileUrl ? (
                        <Suspense fallback={<div className="flex h-full items-center justify-center" role="status">{t.scene.loadingData}</div>}>
                          <PdfPageMedia url={selectedProject.pdfFileUrl} pageNumber={Number(activeMedia?.slice(4))} onPageCount={updatePdfPageCount} className="h-full w-full" />
                        </Suspense>
                      ) : projectImages[activeImageIndex] ? (
                        <button
                          type="button"
                          className="h-full w-full cursor-zoom-in"
                          aria-label={t.projectDetail.zoomIn}
                          onClick={() => setExpandedMedia({ locationKey: location.key, image: urlFor(projectImages[activeImageIndex]).width(2400).quality(90).auto('format').url() })}
                        >
                          <img {...getResponsiveImageProps({
                            source: projectImages[activeImageIndex],
                            baseWidth: 1600,
                            sizes: '(max-width: 768px) 100vw, 60vw',
                            className: 'h-full w-full object-contain',
                            alt: `${selectedProject.name} image ${activeImageIndex + 1}`,
                          })} />
                        </button>
                      ) : null}
                    </MediaTransition>
                    {mediaCount > 1 && (
                      <div className="mt-4 flex shrink-0 items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 text-sm shadow-sm" aria-label={t.projectDetail.gallery}>
                        <button type="button" onClick={() => moveMedia(-1)} aria-label={t.projectDetail.previousImage} className="h-12 w-12 rounded-full border border-stone-200">←</button>
                        <span className="font-medium tabular-nums">{Math.max(1, navigationKeys.indexOf(activeMedia || '') + 1)} / {mediaCount}</span>
                        <button type="button" onClick={() => moveMedia(1)} aria-label={t.projectDetail.nextImage} className="h-12 w-12 rounded-full border border-stone-200">→</button>
                      </div>
                    )}
                    {mediaCount > 1 && (
                      <div className="mt-3 flex gap-2 overflow-x-auto pb-2" aria-label={t.projectDetail.gallery}>
                        {navigationKeys.map((key, index) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => navigateMedia(key)}
                            aria-label={key.startsWith('pdf-') ? `PDF page ${key.slice(4)}` : `${selectedProject.name} image ${index + 1}`}
                            aria-current={activeMedia === key ? 'true' : undefined}
                            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium ${activeMedia === key ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white text-stone-700'}`}
                          >
                            {key.startsWith('pdf-') ? `PDF ${key.slice(4)}` : String(index + 1).padStart(2, '0')}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-stone-400">
                     {t.projectDetail.noImage}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        ) : (
          <DesktopProjectViewer key={selectedProject._id} project={selectedProject} activeMedia={activeMedia} mediaKeys={mediaKeys} direction={mediaDirection} onMediaChange={moveMedia} onPdfPageCount={updatePdfPageCount} onClose={closeProject} />
        ))}
      </AnimatePresence>

      {/* Fullscreen Image Viewer */}
      <FullscreenImageOverlay 
        selectedImage={fullscreenImage} 
        onClose={() => setExpandedMedia(null)}
      />
    </div>
  );
}
