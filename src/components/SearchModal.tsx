import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getEdition } from '@/src/lib/constitutionParser';
import { searchConstitution } from '@/src/lib/searchEngine';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { setHighlightTerm, setSearchCategory, setSearchQuery } from '@/src/store/constitutionSlice';
import { closeSearch } from '@/src/store/uiSlice';
import type { SearchResultItem, SectionCategory } from '@/src/types/constitution';

function HighlightedText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const terms = trimmed
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (terms.length === 0) return <>{text}</>;

  const regex = new RegExp(`(${terms.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        terms.some((t) => new RegExp(`^${t}$`, 'i').test(part)) ? (
          <mark
            key={i}
            className="bg-blue-600/15 dark:bg-blue-400/25 text-blue-700 dark:text-blue-300 px-0.5 rounded-xs font-medium"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

export function SearchModal() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const searchOpen = useAppSelector((state) => state.ui.searchOpen);
  const language = useAppSelector((state) => state.ui.language);
  const searchQuery = useAppSelector((state) => state.constitution.searchQuery);
  const searchCategory = useAppSelector((state) => state.constitution.searchCategory);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const edition = getEdition(language);

  const results = useMemo(() => {
    return searchConstitution(edition, searchQuery, searchCategory, 35);
  }, [edition, searchQuery, searchCategory]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery, searchCategory, language]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const handleSelect = (item: SearchResultItem) => {
    dispatch(setHighlightTerm(searchQuery.trim()));
    dispatch(closeSearch());
    const hash = item.headingId ? `#${item.headingId}` : '';
    navigate(`/constitution/${item.sectionSlug}${hash}`);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!searchOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        dispatch(closeSearch());
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        handleSelect(results[selectedIndex]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const labels =
    language === 'si'
      ? {
          placeholder: 'පරිච්ඡේද, වගන්ති, මූලධර්ම හෝ පද සොයන්න…',
          all: 'සියල්ල',
          chapters: 'පරිච්ඡේද',
          schedules: 'උපලේඛන',
          glossary: 'පදමාලාව',
          emptyTitle: 'ආණ්ඩුක්‍රම ව්‍යවස්ථාව තුළ සොයන්න',
          emptyHint: 'උදාහරණ: "ස්වාධීනත්වය", "වගන්තිය 4", "DEFCON", "මූල්‍ය"',
          noResults: 'ගැලපෙන ප්‍රතිඵල හමු නොවීය.',
          resultsCount: 'ප්‍රතිඵල',
          close: 'වසන්න',
        }
      : {
          placeholder: 'Search chapters, articles, principles, or terms…',
          all: 'All',
          chapters: 'Chapters',
          schedules: 'Schedules',
          glossary: 'Glossary',
          emptyTitle: 'Search the Constitution',
          emptyHint: 'Try searching "Independence", "Article 4", "DEFCON", "Stoic", or "Couple Finance".',
          noResults: 'No matching provisions found.',
          resultsCount: 'results',
          close: 'Close',
        };

  const categories: Array<{ value: 'all' | SectionCategory; label: string }> = [
    { value: 'all', label: labels.all },
    { value: 'chapter', label: labels.chapters },
    { value: 'schedule', label: labels.schedules },
    { value: 'glossary', label: labels.glossary },
  ];

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={labels.emptyTitle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-end sm:items-start justify-center pt-4 sm:pt-16 px-0 sm:px-4 bg-zinc-950/45 dark:bg-black/70 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) dispatch(closeSearch());
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col bg-white dark:bg-[#111114] border-t sm:border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-xl shadow-2xl overflow-hidden"
          >
            {/* Search Input Row */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800">
              <Search className="w-5 h-5 text-zinc-400 shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                placeholder={labels.placeholder}
                className="w-full bg-transparent text-base text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => dispatch(setSearchQuery(''))}
                  className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 px-2 py-1 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => dispatch(closeSearch())}
                aria-label={labels.close}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="px-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/60 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-1" role="tablist" aria-label="Search scope">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    role="tab"
                    aria-selected={searchCategory === cat.value}
                    onClick={() => dispatch(setSearchCategory(cat.value))}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      searchCategory === cat.value
                        ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 border border-zinc-200 dark:border-zinc-700 shadow-2xs'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {searchQuery.trim() && (
                <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  {results.length} {labels.resultsCount}
                </span>
              )}
            </div>

            {/* Results List */}
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800/80 reader-scroll">
              {!searchQuery.trim() ? (
                <div className="px-6 py-12 text-center space-y-2.5">
                  <BookOpen className="w-6 h-6 mx-auto text-zinc-400" aria-hidden="true" />
                  <p className="font-editorial text-base font-medium text-zinc-900 dark:text-zinc-100">
                    {labels.emptyTitle}
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
                    {labels.emptyHint}
                  </p>
                </div>
              ) : results.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  {labels.noResults}
                </div>
              ) : (
                results.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`w-full text-left px-5 py-4 transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                        isSelected
                          ? 'bg-zinc-100/90 dark:bg-zinc-800/70'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                          <HighlightedText text={item.sectionTitle} query={searchQuery} />
                        </p>
                        {item.headingText && (
                          <p className="font-editorial text-base font-semibold text-zinc-950 dark:text-zinc-50">
                            <HighlightedText text={item.headingText} query={searchQuery} />
                          </p>
                        )}
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          <HighlightedText text={item.snippet} query={searchQuery} />
                        </p>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 mt-1 transition-all ${
                          isSelected
                            ? 'opacity-100 translate-x-0.5 text-blue-600 dark:text-blue-400'
                            : 'opacity-25'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              )}
            </div>

            {/* Keyboard Footer Hint */}
            <div className="px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-between text-xs text-zinc-400">
              <span>↑↓ Navigate · Enter Open · Esc Close</span>
              <span className="tabular-nums">{edition.stats.totalArticles} Articles Indexed</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
