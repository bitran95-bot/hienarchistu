/* eslint-disable react-refresh/only-export-components */
import { StrictMode, lazy, Suspense, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { I18nProvider } from './i18n'
import './index.css'
import { registerSW } from 'virtual:pwa-register'
import { useStore } from './store/useStore'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { startAnalytics } from './utils/analytics'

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

// Page transition variants
const pageVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

function AnimatedRoutes() {
  const fetchData = useStore(state => state.fetchData)
  useEffect(() => { void fetchData() }, [fetchData])
  const location = useLocation()
  const routeKey = /^\/projects(?:\/[^/]+)?$/.test(location.pathname) ? '/projects' : location.pathname
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={routeKey}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.25, ease: 'easeInOut' }}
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
  )
}

// Keep generated metadata for crawlers and no-JS visitors, then hand ownership
// to React Helmet for client-side navigation without duplicate canonical/OG tags.
document.head.querySelectorAll('[data-static-seo]').forEach(element => element.remove());

// Register after load; optional 3D/PDF assets are fetched only when needed.
// A new deploy waits behind the old service worker until every tab is closed,
// so visitors kept seeing the previous design. Switch to the new version as
// soon as nobody is filling in a form, otherwise when the tab is hidden.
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
startAnalytics();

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
