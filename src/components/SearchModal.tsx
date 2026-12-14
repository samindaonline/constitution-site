import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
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
            className="bg-[#1E3A8A]/15 dark:bg-[#60A5FA]/25 text-[#1E3A8A] dark:text-[#93C5FD] px-0.5 rounded-xs font-medium"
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
      setTimeout(() => inputRef.current?.focus(), 20);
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

  if (!searchOpen) return null;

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
    <div
      role="dialog"
      aria-modal="true"
      aria-label={labels.emptyTitle}
      className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4 bg-[#1C1917]/40 dark:bg-black/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) dispatch(closeSearch());
      }}
    >
      <div className="w-full max-w-2xl bg-[#FBF9F5] dark:bg-[#191715] border border-[#E7E2D8] dark:border-[#2E2A26] rounded-lg shadow-2xl overflow-hidden">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E7E2D8] dark:border-[#2E2A26]">
          <Search className="w-5 h-5 text-[#57534E] dark:text-[#A8A29E] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            placeholder={labels.placeholder}
            className="w-full bg-transparent text-base text-[#1C1917] dark:text-[#F2EFE9] placeholder:text-[#78716C] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(''))}
              className="text-xs text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] px-2 py-1 cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => dispatch(closeSearch())}
            aria-label={labels.close}
            className="p-1.5 text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] rounded cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="px-4 py-2.5 bg-[#F3EFE8]/70 dark:bg-[#141312] border-b border-[#E7E2D8] dark:border-[#2E2A26] flex items-center justify-between gap-4">
          <div className="flex items-center gap-1" role="tablist" aria-label="Search scope">
            {categories.map((cat) => (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={searchCategory === cat.value}
                onClick={() => dispatch(setSearchCategory(cat.value))}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  searchCategory === cat.value
                    ? 'bg-white dark:bg-[#262320] text-[#1C1917] dark:text-[#F2EFE9] border border-[#E7E2D8] dark:border-[#36322D]'
                    : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {searchQuery.trim() && (
            <span className="text-xs text-[#57534E] dark:text-[#A8A29E] tabular-nums">
              {results.length} {labels.resultsCount}
            </span>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#E7E2D8] dark:divide-[#292522]">
          {!searchQuery.trim() ? (
            <div className="px-6 py-10 text-center space-y-2">
              <BookOpen className="w-6 h-6 mx-auto text-[#78716C]" aria-hidden="true" />
              <p className="font-editorial text-base font-medium text-[#1C1917] dark:text-[#F2EFE9]">
                {labels.emptyTitle}
              </p>
              <p className="text-sm text-[#57534E] dark:text-[#A8A29E] max-w-md mx-auto">
                {labels.emptyHint}
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#57534E] dark:text-[#A8A29E]">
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
                      ? 'bg-[#F3EFE8] dark:bg-[#221F1C]'
                      : 'hover:bg-[#F3EFE8]/60 dark:hover:bg-[#1E1C1A]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[#57534E] dark:text-[#A8A29E] truncate">
                      <HighlightedText text={item.sectionTitle} query={searchQuery} />
                    </p>
                    {item.headingText && (
                      <p className="font-editorial text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                        <HighlightedText text={item.headingText} query={searchQuery} />
                      </p>
                    )}
                    <p className="text-sm text-[#57534E] dark:text-[#A8A29E] line-clamp-2 leading-relaxed">
                      <HighlightedText text={item.snippet} query={searchQuery} />
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-opacity ${
                      isSelected ? 'opacity-100 text-[#1E3A8A] dark:text-[#60A5FA]' : 'opacity-30'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>

        {/* Keyboard Footer Hint */}
        <div className="px-4 py-2.5 border-t border-[#E7E2D8] dark:border-[#2E2A26] bg-[#F3EFE8]/50 dark:bg-[#141312] flex items-center justify-between text-xs text-[#78716C]">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span className="tabular-nums">{edition.stats.totalArticles} Articles Indexed</span>
        </div>
      </div>
    </div>
  );
}
