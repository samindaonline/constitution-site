import { MotionConfig } from 'motion/react';
import { Component, type ErrorInfo, type ReactNode, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExportPdfModal } from './components/ExportPdfModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { PrintableConstitution } from './components/PrintableConstitution';
import { SearchModal } from './components/SearchModal';
import { ShareArticleModal } from './components/ShareArticleModal';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { ReaderPage } from './pages/ReaderPage';
import { useAppDispatch, useAppSelector } from './store';
import { toggleSearch } from './store/uiSlice';

function resolveRouterBasename(): string {
  const rawBase = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  if (!rawBase || rawBase === '/') return '/';
  if (typeof window !== 'undefined') {
    const pathLower = window.location.pathname.toLowerCase();
    const baseLower = rawBase.toLowerCase();
    if (pathLower === baseLower || pathLower.startsWith(`${baseLower}/`)) {
      return window.location.pathname.slice(0, rawBase.length);
    }
  }
  return '/';
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-100">
          <div className="max-w-md w-full p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] space-y-3">
            <h1 className="font-editorial text-xl font-semibold">Unable to render page</h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);
  const language = useAppSelector((state) => state.ui.language);
  const readerFontSize = useAppSelector((state) => state.ui.readerFontSize);
  const printScope = useAppSelector((state) => state.ui.printScope);
  const routerBasename = resolveRouterBasename();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('constitution-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem('constitution-lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    try {
      window.localStorage.setItem('constitution-font-size', readerFontSize);
    } catch {
      // Ignore storage errors
    }
  }, [readerFontSize]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        dispatch(toggleSearch());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatch]);

  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <BrowserRouter basename={routerBasename}>
          <div className="min-h-screen flex flex-col bg-[#FAFAFA] dark:bg-[#09090B] text-[#09090B] dark:text-[#FAFAFA] transition-colors duration-200">
            <Header />
            <SearchModal />
            <ExportPdfModal />
            <ShareArticleModal />
            <div className={`flex-1 ${printScope === 'full' ? 'print:hidden' : ''}`}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/constitution" element={<ReaderPage />} />
                <Route path="/constitution/:slug" element={<ReaderPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <PrintableConstitution />
            <Footer />
          </div>
        </BrowserRouter>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
