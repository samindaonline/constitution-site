import { MotionConfig } from 'motion/react';
import { useEffect } from 'react';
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

export default function App() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);
  const language = useAppSelector((state) => state.ui.language);
  const readerFontSize = useAppSelector((state) => state.ui.readerFontSize);
  const printScope = useAppSelector((state) => state.ui.printScope);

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
    <MotionConfig reducedMotion="user">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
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
  );
}
