/* eslint-disable react-refresh/only-export-components */
import { StrictMode, lazy, Suspense, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, MotionConfig, useAnimationControls, useReducedMotion } from 'framer-motion'
import { I18nProvider } from './i18n'
import './index.css'
import { registerSW } from 'virtual:pwa-register'
import { useStore } from './store/useStore'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { startAnalytics } from './utils/analytics'
import { startKeepPhrases } from './utils/keepPhrases'

// Lazy load trang phụ để không ảnh hưởng trang chính 3D
const ShopPage = lazy(() => import('./pages/ShopPage'))
const DownloadPage = lazy(() => import('./pages/DownloadPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const ServicesPage = lazy(() => import('./pages/ServicesPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const LoadingFallback = () => (
  <div className="min-h-screen bg-paper flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-4 border-amber-700/20 border-t-amber-700 animate-spin" />
  </div>
)

// Chuyển trang (thông số từ Hiên Site Tuner): một màn che màu than chì kéo lên che trang cũ,
// trang mới gắn vào bên dưới rồi màn che rút lên trên, tổng cộng 750ms. Từng phần tử của
// trang mới có hiệu ứng riêng (lớp .enter-* trong index.css), bắt đầu khi màn che rút đi.
const CURTAIN_HALF = 0.375
const CURTAIN_EASE = [0.7, 0, 0.3, 1] as const

const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, ease: 'easeOut' } },
  // Trang cũ mờ nhanh trong lúc màn che kéo lên. Giữ ngắn: trang chủ 3D vẫn vẽ trong lúc
  // chờ, nên chờ lâu hơn làm trang mới mở chậm hẳn trên máy yếu.
  exit: { opacity: 0, transition: { duration: 0.18, ease: 'easeIn' } },
} as const

const reducedPageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
} as const

function PageCurtain({ routeKey }: { routeKey: string }) {
  const reduced = useReducedMotion()
  const controls = useAnimationControls()
  const firstRoute = useRef(routeKey)
  useEffect(() => {
    if (routeKey === firstRoute.current || reduced) return
    firstRoute.current = ''
    let cancelled = false
    void (async () => {
      controls.set({ scaleY: 0, originY: 1 })
      await controls.start({ scaleY: 1, transition: { duration: CURTAIN_HALF, ease: CURTAIN_EASE } })
      if (cancelled) return
      controls.set({ originY: 0 })
      await controls.start({ scaleY: 0, transition: { duration: CURTAIN_HALF, ease: CURTAIN_EASE, delay: 0.04 } })
    })()
    return () => { cancelled = true }
  }, [routeKey, reduced, controls])
  // Gắn thẳng vào body để nằm trên mọi lớp phủ (kể cả trang chi tiết dự án).
  return createPortal(<motion.div aria-hidden="true" data-page-curtain className="pointer-events-none fixed inset-0 z-[400] bg-ink"
    initial={{ scaleY: 0 }} animate={controls} style={{ originY: 1, willChange: 'transform' }} />, document.body)
}

function AnimatedRoutes() {
  const fetchData = useStore(state => state.fetchData)
  useEffect(() => { void fetchData() }, [fetchData])
  const location = useLocation()
  const reduced = useReducedMotion()
  const routeKey = /^\/projects(?:\/[^/]+)?$/.test(location.pathname) ? '/projects' : location.pathname
  return (
    <>
    <PageCurtain routeKey={routeKey} />
    <AnimatePresence mode="wait" onExitComplete={() => { if (!window.location.hash) window.scrollTo(0, 0) }}>
      <motion.div
        key={routeKey}
        variants={reduced ? reducedPageVariants : pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ minHeight: '100vh' }}
      >
        <Routes location={location}>
          <Route path="/" element={<App />} />
          <Route path="/shop" element={
            <ErrorBoundary>
              <Suspense fallback={<LoadingFallback />}>
                <ShopPage />
              </Suspense>
            </ErrorBoundary>
          } />
          <Route path="/download" element={
            <ErrorBoundary>
              <Suspense fallback={<LoadingFallback />}>
                <DownloadPage />
              </Suspense>
            </ErrorBoundary>
          } />
          <Route path="/projects/:slug?" element={
            <ErrorBoundary>
              <Suspense fallback={<LoadingFallback />}>
                <ProjectsPage />
              </Suspense>
            </ErrorBoundary>
          } />
          <Route path="/services" element={
            <ErrorBoundary>
              <Suspense fallback={<LoadingFallback />}>
                <ServicesPage />
              </Suspense>
            </ErrorBoundary>
          } />
          <Route path="*" element={
            <Suspense fallback={<LoadingFallback />}>
              <NotFoundPage />
            </Suspense>
          } />
        </Routes>
      </motion.div>
    </AnimatePresence>
    </>
  )
}

// Keep generated metadata for crawlers and no-JS visitors, then hand ownership
// to React Helmet for client-side navigation without duplicate canonical/OG tags.
document.head.querySelectorAll('[data-static-seo]').forEach(element => element.remove());

// Register after load; optional 3D/PDF assets are fetched only when needed.
// Bản deploy mới phải chờ service worker cũ cho tới khi mọi tab đóng, nên khách quay lại vẫn chạy
// bản cũ và bản cũ gọi tới file JS (cảnh 3D) đã bị xoá ở bản mới. Chuyển sang bản mới ngay khi không
// ai đang gõ dở form; nếu đang gõ thì chờ tới lúc tab bị ẩn.
const hasUnsavedInput = () => Array.from(document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea'))
  .some(field => field.type !== 'hidden' && field.type !== 'checkbox' && field.type !== 'radio' && field.value.trim() !== '');
if (import.meta.env.PROD) window.addEventListener('load', () => {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      if (!hasUnsavedInput()) return void updateSW(true);
      const applyWhenHidden = () => {
        if (document.visibilityState === 'hidden' && !hasUnsavedInput()) void updateSW(true);
      };
      document.addEventListener('visibilitychange', applyWhenHidden);
    },
  });
}, { once: true });

// Một file JS tải sau (ví dụ cảnh 3D) không còn trên máy chủ: trang đang chạy bản cũ. Tải lại một lần
// để lấy bản mới thay vì hiện "Không thể tải không gian 3D".
window.addEventListener('vite:preloadError', event => {
  const key = 'hien-stale-reload';
  if (sessionStorage.getItem(key)) return;
  event.preventDefault();
  sessionStorage.setItem(key, '1');
  void navigator.serviceWorker?.getRegistration().then(reg => reg?.update()).finally(() => location.reload());
});
startAnalytics();
startKeepPhrases();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <I18nProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <AnimatedRoutes />
          </BrowserRouter>
        </MotionConfig>
      </I18nProvider>
    </HelmetProvider>
  </StrictMode>,
)
