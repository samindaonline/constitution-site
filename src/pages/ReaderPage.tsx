import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Home,
  List,
  Share2,
  X,
} from 'lucide-react';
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
  setLanguage,
  setMobileSidebarOpen,
  toggleSectionExpanded,
} from '@/src/store/uiSlice';

export function ReaderPage() {
  const { slug } = useParams<{ slug?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const language = useAppSelector((state) => state.ui.language);
  const expandedSectionSlugs = useAppSelector((state) => state.ui.expandedSectionSlugs);
  const mobileSidebarOpen = useAppSelector((state) => state.ui.mobileSidebarOpen);
  const activeHeadingId = useAppSelector((state) => state.constitution.activeHeadingId);
  const readingProgress = useAppSelector((state) => state.constitution.readingProgress);
  const highlightTerm = useAppSelector((state) => state.constitution.highlightTerm);

  const [shareCopied, setShareCopied] = useState(false);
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

  useDocumentMeta({
    title: `${currentSection.title} — ${edition.metadata.documentLabel}`,
    description: currentSection.plainText.slice(0, 155) + '…',
    lang: language,
  });

  // Sync active section & expand it in left navigation
  useEffect(() => {
    if (!currentSection) return;
    dispatch(setActiveSectionSlug(currentSection.slug));
    dispatch(ensureSectionExpanded(currentSection.slug));
    dispatch(setMobileSidebarOpen(false));
  }, [currentSection, dispatch]);

  // Scroll to hash anchor or top of page on section/hash change
  useEffect(() => {
    const hash = location.hash.replace(/^#/, '');
    if (hash) {
      dispatch(setActiveHeadingId(hash));
      const timer = setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
      dispatch(setActiveHeadingId(currentSection?.headings[0]?.id ?? null));
    }
  }, [location.hash, currentSection?.slug, dispatch]);

  // Clear temporary search highlight when user changes sections manually without search
  useEffect(() => {
    return () => {
      dispatch(setHighlightTerm(''));
    };
  }, [currentSection?.slug, dispatch]);

  // Track reading progress & scroll-spy active heading
  useEffect(() => {
    const onScroll = () => {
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
        rootMargin: '-96px 0px -65% 0px',
        threshold: 0.05,
      }
    );

    headingElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentSection, dispatch]);

  const handleShareSection = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors silently
    }
  };

  const labels =
    language === 'si'
      ? {
          home: 'මුල් පිටුව',
          constitution: 'ආණ්ඩුක්‍රම ව්‍යවස්ථාව',
          contents: 'පරිච්ඡේද සහ වගන්ති',
          onThisPage: 'මෙම කොටසේ අන්තර්ගතය',
          previous: 'පෙර කොටස',
          next: 'ඊළඟ කොටස',
          share: 'සබැඳිය පිටපත් කරන්න',
          copied: 'පිටපත් විය',
          minRead: 'මිනිත්තු කියවීම',
          words: 'වචන',
          articles: 'වගන්ති',
          sectionsButton: 'පටුන',
        }
      : {
          home: 'Home',
          constitution: 'Constitution',
          contents: 'Chapters & Articles',
          onThisPage: 'In this section',
          previous: 'Previous',
          next: 'Next',
          share: 'Share link',
          copied: 'Copied',
          minRead: 'min read',
          words: 'words',
          articles: 'Articles',
          sectionsButton: 'Contents',
        };

  const renderSidebarNavigation = () => (
    <div className="space-y-5">
      {availableLanguages.length > 1 && (
        <div className="flex items-center justify-between pb-4 border-b border-[#E7E2D8] dark:border-[#292522]">
          <span className="text-xs font-medium uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
            {language === 'si' ? 'භාෂාව' : 'Edition'}
          </span>
          <div className="inline-flex items-center p-0.5 bg-[#F3EFE8] dark:bg-[#1C1A18] border border-[#E7E2D8] dark:border-[#292522] rounded-md">
            <button
              type="button"
              onClick={() => dispatch(setLanguage('en'))}
              className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                language === 'en'
                  ? 'bg-white dark:bg-[#2A2724] text-[#1C1917] dark:text-[#F2EFE9]'
                  : 'text-[#57534E] dark:text-[#A8A29E]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => dispatch(setLanguage('si'))}
              className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                language === 'si'
                  ? 'bg-white dark:bg-[#2A2724] text-[#1C1917] dark:text-[#F2EFE9]'
                  : 'text-[#57534E] dark:text-[#A8A29E]'
              }`}
            >
              සිං
            </button>
          </div>
        </div>
      )}

      <nav aria-label={labels.contents} className="space-y-1">
        {edition.sections.map((section) => {
          const isActiveSection = section.slug === currentSection.slug;
          const isExpanded = expandedSectionSlugs.includes(section.slug);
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
                    className="p-1.5 text-[#78716C] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] rounded cursor-pointer shrink-0"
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
                  className={`flex-1 py-1.5 px-2 text-sm rounded transition-colors truncate ${
                    isActiveSection
                      ? 'font-semibold text-[#1E3A8A] dark:text-[#60A5FA] bg-[#F3EFE8] dark:bg-[#1C1A18]'
                      : 'text-[#44403C] dark:text-[#C7C2BA] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-[#F3EFE8]/60 dark:hover:bg-[#1C1A18]/60'
                  }`}
                  title={section.title}
                >
                  {section.title}
                </Link>
              </div>

              {hasChildren && isExpanded && (
                <div className="ml-6 pl-3 border-l border-[#E7E2D8] dark:border-[#292522] space-y-0.5 py-1">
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
                        className={`w-full text-left py-1 px-2 text-xs rounded transition-colors truncate block cursor-pointer ${
                          isActiveHeading
                            ? 'font-medium text-[#1E3A8A] dark:text-[#60A5FA] bg-[#F3EFE8]/80 dark:bg-[#1C1A18]'
                            : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                        }`}
                        title={heading.text}
                      >
                        {heading.text}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="bg-[#FBF9F5] dark:bg-[#121110] min-h-screen transition-colors">
      {/* Reading Progress Bar */}
      <div
        className="fixed top-16 left-0 right-0 h-[2px] z-30 bg-[#E7E2D8]/60 dark:bg-[#292522]/60 pointer-events-none"
        role="progressbar"
        aria-valuenow={readingProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Reading progress"
      >
        <div
          className="h-full bg-[#1E3A8A] dark:bg-[#60A5FA] transition-[width] duration-150 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Mobile Reader Control Bar (kept minimal to respect <=15% sticky viewport cap) */}
      <div className="lg:hidden border-b border-[#E7E2D8] dark:border-[#292522] bg-[#F3EFE8]/70 dark:bg-[#191715] px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => dispatch(setMobileSidebarOpen(true))}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] py-1 cursor-pointer"
        >
          <List className="w-4 h-4 text-[#57534E] dark:text-[#A8A29E]" aria-hidden="true" />
          <span>{labels.sectionsButton}</span>
        </button>
        <span className="text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
          {currentSection.shortTitle}
        </span>
      </div>

      {/* Mobile Slide-Over Sidebar */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label={labels.contents}
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => dispatch(setMobileSidebarOpen(false))}
          />
          <aside className="relative w-80 max-w-[85vw] bg-[#FBF9F5] dark:bg-[#141312] border-r border-[#E7E2D8] dark:border-[#292522] h-full overflow-y-auto p-5 z-10">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E7E2D8] dark:border-[#292522]">
              <span className="font-editorial text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                {labels.contents}
              </span>
              <button
                type="button"
                onClick={() => dispatch(setMobileSidebarOpen(false))}
                aria-label="Close contents"
                className="p-1.5 text-[#57534E] dark:text-[#A8A29E] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarNavigation()}
          </aside>
        </div>
      )}

      {/* Three-Column Desktop Reader Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Sidebar: Chapters & Articles */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-3">
          {renderSidebarNavigation()}
        </aside>

        {/* Center Main Content Area */}
        <main ref={articleContainerRef} className="lg:col-span-6 min-w-0">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A8A29E] mb-6"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.home}</span>
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/constitution"
              className="hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors"
            >
              {labels.constitution}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#1C1917] dark:text-[#F2EFE9] font-medium truncate max-w-[260px]">
              {currentSection.shortTitle}
            </span>
          </nav>

          {/* Document Header */}
          <header className="pb-6 mb-8 border-b border-[#E7E2D8] dark:border-[#292522] space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-[#1C1917] dark:text-[#F2EFE9] text-balance">
              {currentSection.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E] tabular-nums">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] bg-[#F3EFE8] dark:bg-[#1C1A18] border border-[#E7E2D8] dark:border-[#292522] rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                {shareCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span className="text-emerald-700 dark:text-emerald-400">{labels.copied}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{labels.share}</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {/* Rendered Markdown Body */}
          <article className="max-w-prose">
            <MarkdownRenderer
              section={currentSection}
              edition={edition}
              highlightTerm={highlightTerm}
            />
          </article>

          {/* Previous / Next Navigation */}
          <nav
            aria-label="Section navigation"
            className="mt-14 pt-8 border-t border-[#E7E2D8] dark:border-[#292522] grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevSection ? (
              <Link
                to={`/constitution/${prevSection.slug}`}
                className="group p-4 border border-[#E7E2D8] dark:border-[#292522] hover:border-[#1E3A8A]/40 dark:hover:border-[#60A5FA]/40 rounded-md transition-colors space-y-1"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[#57534E] dark:text-[#A8A29E]">
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{labels.previous}</span>
                </span>
                <p className="font-editorial text-base font-medium text-[#1C1917] dark:text-[#F2EFE9] group-hover:text-[#1E3A8A] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-1">
                  {prevSection.title}
                </p>
              </Link>
            ) : (
              <div />
            )}

            {nextSection ? (
              <Link
                to={`/constitution/${nextSection.slug}`}
                className="group p-4 border border-[#E7E2D8] dark:border-[#292522] hover:border-[#1E3A8A]/40 dark:hover:border-[#60A5FA]/40 rounded-md transition-colors space-y-1 sm:text-right"
              >
                <span className="inline-flex items-center sm:justify-end gap-1.5 text-xs text-[#57534E] dark:text-[#A8A29E]">
                  <span>{labels.next}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <p className="font-editorial text-base font-medium text-[#1C1917] dark:text-[#F2EFE9] group-hover:text-[#1E3A8A] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-1">
                  {nextSection.title}
                </p>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </main>

        {/* Right Sidebar: Current Document Table of Contents */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pl-3">
          {currentSection.headings.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[#57534E] dark:text-[#A8A29E]">
                {labels.onThisPage}
              </h2>
              <nav aria-label={labels.onThisPage} className="space-y-1 border-l border-[#E7E2D8] dark:border-[#292522]">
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
                          ? 'border-[#1E3A8A] dark:border-[#60A5FA] text-[#1E3A8A] dark:text-[#60A5FA] font-medium'
                          : 'border-transparent text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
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
      </div>
    </div>
  );
}
