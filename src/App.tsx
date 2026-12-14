import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SearchModal } from './components/SearchModal';
import { AboutPage } from './pages/AboutPage';
import { HomePage } from './pages/HomePage';
import { ReaderPage } from './pages/ReaderPage';
import { useAppDispatch, useAppSelector } from './store';
import { toggleSearch } from './store/uiSlice';

export default function App() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);
  const language = useAppSelector((state) => state.ui.language);

  // Sync theme class with document.documentElement and localStorage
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

  // Persist language choice
  useEffect(() => {
    try {
      window.localStorage.setItem('constitution-lang', language);
    } catch {
      // Ignore storage errors
    }
  }, [language]);

  // Global Ctrl+K / Cmd+K shortcut for full-text search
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
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#FBF9F5] dark:bg-[#121110] text-[#1C1917] dark:text-[#F2EFE9] transition-colors">
        <Header />
        <SearchModal />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/constitution" element={<ReaderPage />} />
            <Route path="/constitution/:slug" element={<ReaderPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
