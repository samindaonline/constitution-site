import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { getAvailableLanguages, getEdition } from '@/src/lib/constitutionParser';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { openSearch, setLanguage } from '@/src/store/uiSlice';

export function HomePage() {
  const dispatch = useAppDispatch();
  const language = useAppSelector((state) => state.ui.language);
  const edition = getEdition(language);
  const availableLanguages = getAvailableLanguages();

  useDocumentMeta({
    title: `${edition.metadata.title} — Public Digital Edition`,
    description:
      language === 'si'
        ? `${edition.metadata.title} (අනුවාදය ${edition.metadata.version}). පරිච්ඡේද, වගන්ති සහ සම්පූර්ණ පෙළ සෙවුම සමඟ කියවන්න.`
        : `Read the complete ${edition.metadata.title} (Version ${edition.metadata.version}) with structured chapter navigation and full-text search.`,
    lang: language,
  });

  const copy =
    language === 'si'
      ? {
          kicker: `${edition.metadata.documentLabel} · අනුවාදය ${edition.metadata.version} · ${edition.metadata.status}`,
          readCta: 'ආණ්ඩුක්‍රම ව්‍යවස්ථාව කියවන්න',
          aboutCta: 'ව්‍යුහය සහ අරමුණ',
          searchCta: 'පෙළ සොයන්න',
          statsChapters: 'පරිච්ඡේද',
          statsArticles: 'වගන්ති',
          statsSchedules: 'උපලේඛන',
          statsWords: 'මුළු වචන',
          purposeHeading: 'අරමුණ සහ පදනම',
          valuesHeading: 'මූලික වටිනාකම් හතර',
          valuesSubtitle: 'වගන්තිය 9 සිට 13 දක්වා ප්‍රමුඛතා අනුපිළිවෙලින් පිහිටුවා ඇති මූලධර්ම.',
          structureHeading: 'ආණ්ඩුක්‍රම ව්‍යවස්ථා ව්‍යුහය',
          structureSubtitle: 'සෑම පරිච්ඡේදයක්ම, උපලේඛනයක්ම සහ පදමාලාවම සෘජුවම ප්‍රවේශ වන්න.',
          articlesLabel: 'වගන්ති',
          minRead: 'මිනිත්තු කියවීම',
          declarationHeading: 'මූලික ප්‍රකාශය',
        }
      : {
          kicker: `${edition.metadata.documentLabel} · Version ${edition.metadata.version} · ${edition.metadata.status}`,
          readCta: 'Read the Constitution',
          aboutCta: 'Purpose & Governance',
          searchCta: 'Search Full Text',
          statsChapters: 'Chapters',
          statsArticles: 'Articles',
          statsSchedules: 'Schedules',
          statsWords: 'Total Words',
          purposeHeading: 'Purpose & Founding Covenant',
          valuesHeading: 'Core Constitutional Values',
          valuesSubtitle:
            'Established in order of priority under Chapter II (Articles 9–13) as the highest non-legal norm of personal conduct.',
          structureHeading: 'Structure of the Constitution',
          structureSubtitle:
            'Automatically indexed from the canonical Markdown source documents. Select any section to begin reading.',
          articlesLabel: 'Articles',
          minRead: 'min read',
          declarationHeading: 'Foundational Declaration',
        };

  const leadParagraph = edition.preambleExcerpt[0] ?? '';
  const secondaryParagraph = edition.preambleExcerpt[edition.preambleExcerpt.length - 2] ?? edition.preambleExcerpt[1] ?? '';

  return (
    <div className="bg-[#FBF9F5] dark:bg-[#121110] transition-colors">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 border-b border-[#E7E2D8] dark:border-[#292522]">
        <div className="max-w-4xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs tracking-[0.14em] uppercase text-[#57534E] dark:text-[#A8A29E] font-medium">
              {copy.kicker}
              {edition.metadata.effectiveDate ? ` · ${edition.metadata.effectiveDate}` : ''}
            </p>

            {availableLanguages.length > 1 && (
              <div
                role="group"
                aria-label="Edition language"
                className="inline-flex items-center p-1 bg-[#F3EFE8] dark:bg-[#1C1A18] border border-[#E7E2D8] dark:border-[#292522] rounded-md"
              >
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('en'))}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-white dark:bg-[#2A2724] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('si'))}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    language === 'si'
                      ? 'bg-white dark:bg-[#2A2724] text-[#1C1917] dark:text-[#F2EFE9] shadow-xs'
                      : 'text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  සිංහල
                </button>
              </div>
            )}
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.12] text-[#1C1917] dark:text-[#F2EFE9] text-balance">
            {edition.metadata.title}
          </h1>

          {leadParagraph && (
            <p className="font-editorial text-lg sm:text-xl leading-relaxed text-[#44403C] dark:text-[#D6D3CD] max-w-2xl">
              {leadParagraph}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/constitution"
              className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-[#1E3A8A] hover:bg-[#172E6E] dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#121110]"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{copy.readCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => dispatch(openSearch())}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] bg-[#F3EFE8] dark:bg-[#1C1A18] hover:bg-[#EAE4D9] dark:hover:bg-[#262320] border border-[#E7E2D8] dark:border-[#292522] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#57534E] dark:text-[#A8A29E]" aria-hidden="true" />
              <span>{copy.searchCta}</span>
            </button>

            <Link
              to="/about"
              className="px-3 py-3 text-sm font-medium text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] underline decoration-[#D6CEBE] dark:decoration-[#36322D] underline-offset-4 transition-colors whitespace-nowrap"
            >
              {copy.aboutCta}
            </Link>
          </div>
        </div>

        {/* Computed Structural Metrics Strip */}
        <dl className="mt-14 pt-10 border-t border-[#E7E2D8] dark:border-[#292522] grid grid-cols-2 sm:grid-cols-4 gap-8">
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#57534E] dark:text-[#A8A29E]">
              {copy.statsChapters}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] tabular-nums">
              {edition.stats.totalChapters}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#57534E] dark:text-[#A8A29E]">
              {copy.statsArticles}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] tabular-nums">
              {edition.stats.totalArticles}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#57534E] dark:text-[#A8A29E]">
              {copy.statsSchedules}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] tabular-nums">
              {edition.stats.totalSchedules}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#57534E] dark:text-[#A8A29E]">
              {copy.statsWords}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] tabular-nums">
              {edition.stats.totalWords.toLocaleString()}
            </dd>
          </div>
        </dl>
      </section>

      {/* Purpose & Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-b border-[#E7E2D8] dark:border-[#292522]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              {copy.purposeHeading}
            </h2>
            {secondaryParagraph && (
              <p className="font-editorial text-base sm:text-[17px] leading-relaxed text-[#44403C] dark:text-[#D6D3CD]">
                {secondaryParagraph}
              </p>
            )}
            {edition.foundationalDeclaration && (
              <blockquote className="mt-6 py-5 border-y border-[#E7E2D8] dark:border-[#292522] font-editorial italic text-base leading-relaxed text-[#292524] dark:text-[#E5E0D8]">
                {edition.foundationalDeclaration}
              </blockquote>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                {copy.valuesHeading}
              </h2>
              <p className="mt-2 text-sm text-[#57534E] dark:text-[#A8A29E]">{copy.valuesSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {edition.coreValues.map((value) => (
                <Link
                  key={value.rank}
                  to={`/constitution/${value.sectionSlug}#${value.headingId}`}
                  className="group p-6 bg-[#F3EFE8]/60 dark:bg-[#191715] border border-[#E7E2D8] dark:border-[#292522] hover:border-[#1E3A8A]/40 dark:hover:border-[#60A5FA]/40 rounded-md transition-colors space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium tracking-widest uppercase text-[#57534E] dark:text-[#A8A29E] tabular-nums">
                      0{value.rank}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-[#78716C] group-hover:text-[#1E3A8A] dark:group-hover:text-[#60A5FA] transition-colors"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                    {value.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Structure Index */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
            {copy.structureHeading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#57534E] dark:text-[#A8A29E]">
            {copy.structureSubtitle}
          </p>
        </div>

        <div className="border-t border-[#E7E2D8] dark:border-[#292522] divide-y divide-[#E7E2D8] dark:divide-[#292522]">
          {edition.sections.map((section, idx) => (
            <Link
              key={section.id}
              to={`/constitution/${section.slug}`}
              className="group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 hover:bg-[#F3EFE8]/50 dark:hover:bg-[#191715]/60 px-2 sm:px-4 -mx-2 sm:-mx-4 rounded transition-colors"
            >
              <div className="flex items-baseline gap-4 min-w-0">
                <span className="text-xs font-medium text-[#78716C] tabular-nums w-6 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-editorial text-lg sm:text-xl font-medium text-[#1C1917] dark:text-[#F2EFE9] group-hover:text-[#1E3A8A] dark:group-hover:text-[#60A5FA] transition-colors truncate">
                  {section.title}
                </h3>
              </div>

              <div className="flex items-center gap-3 text-xs text-[#57534E] dark:text-[#A8A29E] pl-10 sm:pl-0 shrink-0 tabular-nums">
                {section.articleRange && (
                  <>
                    <span>
                      {copy.articlesLabel} {section.articleRange}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>
                  {section.readingTimeMinutes} {copy.minRead}
                </span>
                <ArrowRight
                  className="w-4 h-4 text-[#78716C] group-hover:text-[#1E3A8A] dark:group-hover:text-[#60A5FA] transition-colors"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
