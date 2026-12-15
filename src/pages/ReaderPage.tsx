import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Download,
  Home,
  List,
  Maximize2,
  Minimize2,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { MarkdownRenderer } from '@/src/components/MarkdownRenderer';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { getAvailableLanguages, getEdition } from '@/src/lib/constitutionParser';
import { useAppDispatch, useAppSelector } from '@/src/store';
import {
  setActiveHeadingId,
  setActiveSectionSlug,
  setHighlightTerm,
  setReadingProgress,
} from '@/src/store/constitutionSlice';
import {
  ensureSectionExpanded,
  openExportModal,
  openShareModal,
  setExpandedSectionSlugs,
  setLanguage,
  setMobileSidebarOpen,
  setReaderFontSize,
  setSidebarFilter,
  toggleFocusMode,
  toggleSectionExpanded,
  type ReaderFontSize,
} from '@/src/store/uiSlice';

export function ReaderPage() {
  const { slug } = useParams<{ slug?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const language = useAppSelector((state) => state.ui.language);
  const expandedSectionSlugs = useAppSelector((state) => state.ui.expandedSectionSlugs);
  const mobileSidebarOpen = useAppSelector((state) => state.ui.mobileSidebarOpen);
  const readerFontSize = useAppSelector((state) => state.ui.readerFontSize);
  const focusMode = useAppSelector((state) => state.ui.focusMode);
  const sidebarFilter = useAppSelector((state) => state.ui.sidebarFilter);
  const activeHeadingId = useAppSelector((state) => state.constitution.activeHeadingId);
  const readingProgress = useAppSelector((state) => state.constitution.readingProgress);
  const highlightTerm = useAppSelector((state) => state.constitution.highlightTerm);

  const [showScrollTop, setShowScrollTop] = useState(false);
  const articleContainerRef = useRef<HTMLElement>(null);

  const edition = getEdition(language);
  const availableLanguages = getAvailableLanguages();

  const currentIndex = useMemo(() => {
    if (!slug) return 0;
    const found = edition.sections.findIndex((s) => s.slug === slug);
    return found >= 0 ? found : 0;
  }, [edition.sections, slug]);

  const currentSection = edition.sections[currentIndex] ?? edition.sections[0];
  const prevSection = currentIndex > 0 ? edition.sections[currentIndex - 1] : null;
  const nextSection =
    currentIndex < edition.sections.length - 1 ? edition.sections[currentIndex + 1] : null;

  const filteredSections = useMemo(() => {
    const q = sidebarFilter.trim().toLowerCase();
    if (!q) return edition.sections;
    return edition.sections
      .map((sec) => {
        const titleMatches = sec.title.toLowerCase().includes(q);
        const matchingHeadings = sec.headings.filter((h) =>
          h.text.toLowerCase().includes(q)
        );
        if (!titleMatches && matchingHeadings.length === 0) return null;
        return {
          ...sec,
          headings: titleMatches ? sec.headings : matchingHeadings,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null);
  }, [edition.sections, sidebarFilter]);

  useDocumentMeta({
    title: `${currentSection.title} — ${language === 'si' ? 'සෑම්ගේ සංග්‍රහය' : 'Code of Sam'}`,
    description: currentSection.plainText.slice(0, 155) + '…',
    lang: language,
  });

  useEffect(() => {
    if (!currentSection) return;
    dispatch(setActiveSectionSlug(currentSection.slug));
    dispatch(ensureSectionExpanded(currentSection.slug));
    dispatch(setMobileSidebarOpen(false));
  }, [currentSection, dispatch]);

  useEffect(() => {
    const hash = location.hash.replace(/^#/, '');
    if (hash) {
      dispatch(setActiveHeadingId(hash));
      const timer = setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 90);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
      dispatch(setActiveHeadingId(currentSection?.headings[0]?.id ?? null));
    }
  }, [location.hash, currentSection?.slug, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(setHighlightTerm(''));
    };
  }, [currentSection?.slug, dispatch]);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 360);
      const el = articleContainerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.65);
      const scrolled = Math.max(0, -rect.top + 100);
      const pct = Math.min(100, Math.round((scrolled / totalScrollable) * 100));
      dispatch(setReadingProgress(pct));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentSection?.slug, dispatch]);

  // Keyboard chapter navigation (Left/Right arrows when not in input/modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft' && prevSection) {
        navigate(`/constitution/${prevSection.slug}`);
      } else if (e.key === 'ArrowRight' && nextSection) {
        navigate(`/constitution/${nextSection.slug}`);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [prevSection, nextSection, navigate]);

  useEffect(() => {
    if (!currentSection || currentSection.headings.length === 0) return;

    const headingElements = currentSection.headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headingElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          dispatch(setActiveHeadingId(visible[0].target.id));
        }
      },
      {
        rootMargin: '-104px 0px -65% 0px',
        threshold: 0.05,
      }
    );

    headingElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentSection, dispatch]);

  const handleShareSection = () => {
    dispatch(
      openShareModal({
        sectionSlug: currentSection.slug,
        title: currentSection.title,
        sectionTitle: edition.metadata.documentLabel,
        excerpt: currentSection.plainText.slice(0, 210) + (currentSection.plainText.length > 210 ? '…' : ''),
      })
    );
  };

  const allExpandableSlugs = useMemo(
    () => edition.sections.filter((s) => s.headings.length > 0).map((s) => s.slug),
    [edition.sections]
  );
  const allExpanded =
    allExpandableSlugs.length > 0 &&
    allExpandableSlugs.every((s) => expandedSectionSlugs.includes(s));

  const labels =
    language === 'si'
      ? {
          home: 'මුල් පිටුව',
          constitution: 'සෑම්ගේ සංග්‍රහය',
          contents: 'පරිච්ඡේද සහ වගන්ති',
          onThisPage: 'මෙම කොටසේ අන්තර්ගතය',
          previous: 'පෙර කොටස',
          next: 'ඊළඟ කොටස',
          share: 'සබැඳිය',
          copied: 'පිටපත් විය',
          minRead: 'මිනිත්තු කියවීම',
          words: 'වචන',
          articles: 'වගන්ති',
          sectionsButton: 'පටුන',
          filterPlaceholder: 'පරිච්ඡේද හෝ වගන්ති පෙරන්න…',
          focusOn: 'අවධාන ප්‍රකාරය',
          focusOff: 'පටුන පෙන්වන්න',
          exportPdf: 'PDF',
          jumpToArticle: 'වගන්තියකට යන්න…',
          backToTop: 'ඉහළට',
        }
      : {
          home: 'Home',
          constitution: 'Code of Sam',
          contents: 'Chapters & Articles',
          onThisPage: 'In this section',
          previous: 'Previous',
          next: 'Next',
          share: 'Share',
          copied: 'Copied',
          minRead: 'min read',
          words: 'words',
          articles: 'Articles',
          sectionsButton: 'Contents',
          filterPlaceholder: 'Filter chapters or articles…',
          focusOn: 'Focus mode',
          focusOff: 'Show sidebars',
          exportPdf: 'PDF',
          jumpToArticle: 'Jump to article…',
          backToTop: 'Back to top',
        };

  const fontSizeOptions: Array<{ value: ReaderFontSize; label: string; title: string }> = [
    { value: 'sm', label: 'A-', title: 'Compact text' },
    { value: 'md', label: 'A', title: 'Standard text' },
    { value: 'lg', label: 'A+', title: 'Large text' },
  ];

  const renderSidebarNavigation = () => (
    <div className="space-y-4">
      {availableLanguages.length > 1 && (
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            {language === 'si' ? 'භාෂාව' : 'Edition'}
          </span>
          <div className="inline-flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <button
              type="button"
              onClick={() => dispatch(setLanguage('en'))}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-2xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => dispatch(setLanguage('si'))}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                language === 'si'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-2xs'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              සිං
            </button>
          </div>
        </div>
      )}

      {/* Quick Sidebar Filter & Expand/Collapse All */}
      <div className="space-y-2">
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={sidebarFilter}
            onChange={(e) => dispatch(setSidebarFilter(e.target.value))}
            placeholder={labels.filterPlaceholder}
            aria-label={labels.filterPlaceholder}
            className="w-full h-8 pl-8 pr-7 text-xs bg-white dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 dark:focus:border-blue-400 transition-colors"
          />
          {sidebarFilter && (
            <button
              type="button"
              onClick={() => dispatch(setSidebarFilter(''))}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            {labels.contents}
          </span>
          <button
            type="button"
            onClick={() =>
              dispatch(setExpandedSectionSlugs(allExpanded ? [currentSection.slug] : allExpandableSlugs))
            }
            className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
            title={allExpanded ? 'Collapse all chapters' : 'Expand all chapters'}
          >
            {allExpanded ? (
              <>
                <ChevronsDownUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Collapse</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Expand</span>
              </>
            )}
          </button>
        </div>
      </div>

      <nav aria-label={labels.contents} className="space-y-1">
        {filteredSections.length === 0 ? (
          <p className="px-2 py-4 text-xs text-zinc-500 dark:text-zinc-400">
            {language === 'si' ? 'ගැලපෙන කොටස් නොමැත.' : 'No matching sections.'}
          </p>
        ) : (
          filteredSections.map((section) => {
            const isActiveSection = section.slug === currentSection.slug;
            const isExpanded =
              sidebarFilter.trim().length > 0 || expandedSectionSlugs.includes(section.slug);
            const hasChildren = section.headings.length > 0;

            return (
              <div key={section.id} className="space-y-0.5">
                <div className="flex items-center gap-1">
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={() => dispatch(toggleSectionExpanded(section.slug))}
                      aria-label={isExpanded ? `Collapse ${section.title}` : `Expand ${section.title}`}
                      aria-expanded={isExpanded}
                      className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-md cursor-pointer shrink-0 transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  ) : (
                    <span className="w-6.5 shrink-0" />
                  )}

                  <Link
                    to={`/constitution/${section.slug}`}
                    className={`flex-1 py-1.5 px-2.5 text-sm rounded-lg transition-colors truncate ${
                      isActiveSection
                        ? 'font-semibold text-blue-700 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                    }`}
                    title={section.title}
                  >
                    {section.title}
                  </Link>
                </div>

                <AnimatePresence initial={false}>
                  {hasChildren && isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="ml-6 pl-3 border-l border-zinc-200 dark:border-zinc-800 space-y-0.5 py-1">
                        {section.headings.map((heading) => {
                          const isActiveHeading =
                            isActiveSection && activeHeadingId === heading.id;
                          return (
                            <button
                              key={heading.id}
                              type="button"
                              onClick={() => {
                                navigate(`/constitution/${section.slug}#${heading.id}`);
                                dispatch(setMobileSidebarOpen(false));
                              }}
                              className={`w-full text-left py-1 px-2 text-xs rounded-md transition-colors truncate block cursor-pointer ${
                                isActiveHeading
                                  ? 'font-medium text-blue-700 dark:text-blue-400 bg-zinc-100 dark:bg-zinc-900'
                                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                              }`}
                              title={heading.text}
                            >
                              {heading.text}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </nav>
    </div>
  );

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#09090B] min-h-screen transition-colors duration-200">
      {/* Smooth Reading Progress Bar */}
      <div
        className="fixed top-16 left-0 right-0 h-[2px] z-30 bg-zinc-200/70 dark:bg-zinc-800/70 pointer-events-none"
        role="progressbar"
        aria-valuenow={readingProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      >
        <div
          className="h-full bg-blue-600 dark:bg-blue-400 transition-[width] duration-150 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Mobile Reader Control Bar (compact, respects <=15% sticky height cap) */}
      <div className="md:hidden border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => dispatch(setMobileSidebarOpen(true))}
          className="h-10 px-2 -ml-2 inline-flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-zinc-100 cursor-pointer shrink-0 rounded-lg"
        >
          <List className="w-4 h-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          <span>{labels.sectionsButton}</span>
        </button>

        {currentSection.headings.length > 0 && (
          <select
            aria-label={labels.jumpToArticle}
            value={activeHeadingId ?? ''}
            onChange={(e) => {
              if (e.target.value) {
                navigate(`/constitution/${currentSection.slug}#${e.target.value}`);
              }
            }}
            className="h-10 max-w-[58%] text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2.5 text-zinc-700 dark:text-zinc-200 truncate focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          >
            <option value="" disabled>
              {labels.jumpToArticle}
            </option>
            {currentSection.headings.map((h) => (
              <option key={h.id} value={h.id}>
                {h.text}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Animated Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label={labels.contents}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-zinc-950/55 backdrop-blur-2xs"
              onClick={() => dispatch(setMobileSidebarOpen(false))}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-80 max-w-[85vw] bg-white dark:bg-[#111114] border-r border-zinc-200 dark:border-zinc-800 h-full overflow-y-auto p-5 z-10 reader-scroll"
            >
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-200 dark:border-zinc-800">
                <span className="font-editorial text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {labels.contents}
                </span>
                <button
                  type="button"
                  onClick={() => dispatch(setMobileSidebarOpen(false))}
                  aria-label="Close contents"
                  className="w-9 h-9 inline-flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-md cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {renderSidebarNavigation()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Reader Grid (1-col Mobile, 2-col Tablet, 3-col Desktop) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-10 items-start">
        {/* Left Sidebar: Chapters & Articles (Tablet & Desktop) */}
        {!focusMode && (
          <aside className="hidden md:block md:col-span-4 lg:col-span-3 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-3 reader-scroll">
            {renderSidebarNavigation()}
          </aside>
        )}

        {/* Center Main Content Area */}
        <main
          ref={articleContainerRef}
          className={`min-w-0 w-full transition-all duration-200 ${
            focusMode
              ? 'md:col-span-10 md:col-start-2 lg:col-span-8 lg:col-start-3'
              : 'md:col-span-8 lg:col-span-6'
          }`}
        >
          {/* Breadcrumb + Reader Preferences Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-zinc-200/80 dark:border-zinc-800/80">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
            >
              <Link
                to="/"
                className="inline-flex items-center gap-1 hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{labels.home}</span>
              </Link>
              <span aria-hidden="true">/</span>
              <Link
                to="/constitution"
                className="hover:text-zinc-950 dark:hover:text-zinc-100 transition-colors"
              >
                {labels.constitution}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-zinc-900 dark:text-zinc-100 font-medium truncate max-w-[200px]">
                {currentSection.shortTitle}
              </span>
            </nav>

            {/* User-Friendly Reader Controls */}
            <div className="no-print flex items-center gap-2">
              {/* Font Size Segmented Control */}
              <div
                role="group"
                aria-label="Reader text size"
                className="inline-flex items-center p-0.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg"
              >
                {fontSizeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.title}
                    onClick={() => dispatch(setReaderFontSize(opt.value))}
                    className={`px-2 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      readerFontSize === opt.value
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-2xs'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Focus Mode Toggle (Tablet & Desktop) */}
              <button
                type="button"
                onClick={() => dispatch(toggleFocusMode())}
                title={focusMode ? labels.focusOff : labels.focusOn}
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  focusMode
                    ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                    : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                {focusMode ? (
                  <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{focusMode ? labels.focusOff : labels.focusOn}</span>
              </button>

              {/* Export PDF Button */}
              <button
                type="button"
                onClick={() => dispatch(openExportModal('section'))}
                title="Export PDF or Print"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{labels.exportPdf}</span>
              </button>
            </div>
          </div>

          {/* Tablet In-Section Article Jumper (visible on md where right TOC is hidden) */}
          {currentSection.headings.length > 0 && (
            <div className="no-print hidden md:flex lg:hidden items-center justify-between gap-3 mb-6 p-3 bg-zinc-100/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                {labels.onThisPage}
              </span>
              <select
                aria-label={labels.jumpToArticle}
                value={activeHeadingId ?? ''}
                onChange={(e) => {
                  if (e.target.value) {
                    navigate(`/constitution/${currentSection.slug}#${e.target.value}`);
                  }
                }}
                className="max-w-xs text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-zinc-800 dark:text-zinc-200 truncate focus:outline-none focus:ring-2 focus:ring-blue-600/30"
              >
                <option value="" disabled>
                  {labels.jumpToArticle}
                </option>
                {currentSection.headings.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.text}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Animated Section Transition */}
          <motion.div
            key={`${language}-${currentSection.slug}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Document Header */}
            <header className="pb-6 mb-8 border-b border-zinc-200 dark:border-zinc-800 space-y-4">
              <h1 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-tight text-zinc-950 dark:text-zinc-50 text-balance">
                {currentSection.title}
              </h1>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {currentSection.articleRange && (
                    <>
                      <span>
                        {labels.articles} {currentSection.articleRange}
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>
                    {currentSection.readingTimeMinutes} {labels.minRead}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {currentSection.wordCount.toLocaleString()} {labels.words}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleShareSection}
                  className="no-print inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{labels.share}</span>
                </button>
              </div>
            </header>

            {/* Rendered Markdown Body */}
            <article className="max-w-prose w-full">
              <MarkdownRenderer
                section={currentSection}
                edition={edition}
                highlightTerm={highlightTerm}
                fontSize={readerFontSize}
              />
            </article>
          </motion.div>

          {/* Previous / Next Navigation */}
          <nav
            aria-label="Section navigation"
            className="mt-14 pt-8 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevSection ? (
              <Link
                to={`/constitution/${prevSection.slug}`}
                className="group p-4 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 rounded-xl transition-all duration-150 space-y-1 shadow-2xs"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" aria-hidden="true" />
                  <span>{labels.previous}</span>
                </span>
                <p className="font-editorial text-base font-medium text-zinc-950 dark:text-zinc-50 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {prevSection.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextSection ? (
              <Link
                to={`/constitution/${nextSection.slug}`}
                className="group p-4 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 rounded-xl transition-all duration-150 space-y-1 sm:text-right shadow-2xs"
              >
                <span className="inline-flex items-center sm:justify-end gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{labels.next}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
                <p className="font-editorial text-base font-medium text-zinc-950 dark:text-zinc-50 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {nextSection.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </main>

        {/* Right Sidebar: Current Document Table of Contents */}
        {!focusMode && (
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pl-3 reader-scroll">
            {currentSection.headings.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  {labels.onThisPage}
                </h2>
                <nav
                  aria-label={labels.onThisPage}
                  className="space-y-1 border-l border-zinc-200 dark:border-zinc-800"
                >
                  {currentSection.headings.map((heading) => {
                    const isActive = activeHeadingId === heading.id;
                    return (
                      <button
                        key={heading.id}
                        type="button"
                        onClick={() => {
                          navigate(`/constitution/${currentSection.slug}#${heading.id}`);
                        }}
                        className={`w-full text-left py-1.5 pl-3 pr-2 text-xs leading-snug transition-colors block cursor-pointer border-l -ml-[1px] ${
                          isActive
                            ? 'border-blue-600 dark:border-blue-400 text-blue-700 dark:text-blue-400 font-medium'
                            : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                        }`}
                      >
                        {heading.text}
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={labels.backToTop}
            title={labels.backToTop}
            className="no-print fixed bottom-6 right-6 z-30 w-10 h-10 inline-flex items-center justify-center rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 shadow-lg hover:border-blue-500/50 dark:hover:border-blue-400/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
