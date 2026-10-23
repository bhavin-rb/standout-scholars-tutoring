import { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { StructuredData } from './components/StructuredData';
import { HomePage } from './pages/HomePage';

/**
 * The booking flow is a separate chunk, so the landing page does not pay for
 * the form's field, slot-picker and calendar code on first load.
 */
const BookPage = lazy(() => import('./pages/BookPage').then((m) => ({ default: m.BookPage })));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTop />
      <a
        href="#main"
        className="focus:bg-ink sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <StructuredData />
      <main id="main" className="flex-1">
        <Suspense
          fallback={
            <div className="text-ink-soft flex min-h-[60vh] items-center justify-center text-sm">
              Loading…
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/book" element={<BookPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
