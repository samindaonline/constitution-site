import { ArrowRight, BookOpen, Download, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ConstitutionStructureMap } from '@/src/components/ConstitutionStructureMap';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { getAvailableLanguages, getEdition } from '@/src/lib/constitutionParser';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { openExportModal, openSearch, setLanguage } from '@/src/store/uiSlice';

function stripFamilyPrefix(text: string): string {
  return text.replace(/Mahamarakkalage\s+/gi, '').replace(/මහාමාරක්කලගේ\s+/g, '');
}

export function HomePage() {
  const dispatch = useAppDispatch();
  const language = useAppSelector((state) => state.ui.language);
  const edition = getEdition(language);
  const availableLanguages = getAvailableLanguages();
  const displayTitle = stripFamilyPrefix(edition.metadata.title);

  useDocumentMeta({
    title:
      language === 'si'
        ? 'සෑම්ගේ සංග්‍රහය (Code of Sam) — පොදු සංස්කරණය'
        : 'Code of Sam — Public Digital Edition',
    description:
      language === 'si'
        ? `සෑම්ගේ සංග්‍රහය (${displayTitle}, සංස්කරණය ${edition.metadata.version}). පරිච්ඡේද, වගන්ති සහ සම්පූර්ණ පෙළ සෙවුම සමඟ කියවන්න.`
        : `Read the Code of Sam (${displayTitle}, Version ${edition.metadata.version}) with structured chapter navigation and full-text search.`,
    lang: language,
  });

  const copy =
    language === 'si'
      ? {
          title: 'සෑම්ගේ සංග්‍රහය',
          kicker: `Code of Sam · ${edition.metadata.documentLabel} · සංස්කරණය ${edition.metadata.version} · ${edition.metadata.status}`,
          readCta: 'සෑම්ගේ සංග්‍රහය කියවන්න',
          aboutCta: 'ව්‍යුහය සහ අරමුණ',
          searchCta: 'පෙළ සොයන්න',
          exportCta: 'PDF බාගත කරන්න',
          statsChapters: 'පරිච්ඡේද',
          statsArticles: 'වගන්ති',
          statsSchedules: 'උපලේඛන',
          statsWords: 'මුළු වචන',
          purposeHeading: 'අරමුණ සහ පදනම',
          valuesHeading: 'මූලික වටිනාකම් හතර',
          valuesSubtitle: 'වගන්තිය 9 සිට 13 දක්වා ප්‍රමුඛතා අනුපිළිවෙලින් පිහිටුවා ඇති මූලධර්ම.',
          structureHeading: 'සෑම්ගේ සංග්‍රහයේ ව්‍යුහය',
          structureSubtitle: 'සෑම පරිච්ඡේදයක්ම, උපලේඛනයක්ම සහ පදමාලාවම සෘජුවම ප්‍රවේශ වන්න.',
          articlesLabel: 'වගන්ති',
          minRead: 'මිනිත්තු කියවීම',
        }
      : {
          title: 'Code of Sam',
          kicker: `${edition.metadata.documentLabel} · Version ${edition.metadata.version} · ${edition.metadata.status}`,
          readCta: 'Read the Code of Sam',
          aboutCta: 'Purpose & Governance',
          searchCta: 'Search Full Text',
          exportCta: 'Download PDF',
          statsChapters: 'Chapters',
          statsArticles: 'Articles',
          statsSchedules: 'Schedules',
          statsWords: 'Total Words',
          purposeHeading: 'Purpose & Founding Covenant',
          valuesHeading: 'Core Constitutional Values',
          valuesSubtitle:
            'Established in order of priority under Chapter II (Articles 9–13) as the highest non-legal norm of personal conduct.',
          structureHeading: 'Structure of the Code of Sam',
          structureSubtitle:
            'Automatically indexed from the canonical Markdown source documents. Select any section to begin reading.',
          articlesLabel: 'Articles',
          minRead: 'min read',
        };

  const leadParagraph = stripFamilyPrefix(edition.preambleExcerpt[0] ?? '');
  const secondaryParagraph = stripFamilyPrefix(
    edition.preambleExcerpt[edition.preambleExcerpt.length - 2] ??
      edition.preambleExcerpt[1] ??
      ''
  );

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#09090B] transition-colors duration-200">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24 border-b border-zinc-200 dark:border-zinc-800/80">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl space-y-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs tracking-[0.14em] uppercase text-zinc-500 dark:text-zinc-400 font-medium">
              {copy.kicker}
              {edition.metadata.effectiveDate ? ` · ${edition.metadata.effectiveDate}` : ''}
            </p>

            {availableLanguages.length > 1 && (
              <div
                role="group"
                aria-label="Edition language"
                className="inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('en'))}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-2xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('si'))}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    language === 'si'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-2xs'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50'
                  }`}
                >
                  සිංහල
                </button>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[60px] font-semibold tracking-tight leading-[1.08] text-zinc-950 dark:text-zinc-50 text-balance">
              {copy.title}
            </h1>
            <p className="font-editorial text-lg sm:text-xl text-zinc-500 dark:text-zinc-400">
              {displayTitle}
            </p>
          </div>

          {leadParagraph && (
            <p className="font-editorial text-lg sm:text-xl leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-2xl">
              {leadParagraph}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <Link
              to="/constitution"
              className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg shadow-xs transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#09090B]"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{copy.readCta}</span>
              <ArrowRight
                className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={() => dispatch(openSearch())}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-2xs"
            >
              <Search className="w-4 h-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              <span>{copy.searchCta}</span>
            </button>

            <button
              type="button"
              onClick={() => dispatch(openExportModal('full'))}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 text-sm font-medium text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-2xs"
            >
              <Download className="w-4 h-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
              <span>{copy.exportCta}</span>
            </button>

            <Link
              to="/about"
              className="px-2 py-2.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 underline decoration-zinc-300 dark:decoration-zinc-700 underline-offset-4 transition-colors whitespace-nowrap"
            >
              {copy.aboutCta}
            </Link>
          </div>
        </motion.div>

        {/* Computed Structural Metrics Strip */}
        <dl className="mt-14 pt-10 border-t border-zinc-200 dark:border-zinc-800/80 grid grid-cols-2 sm:grid-cols-4 gap-8">
          <div>
            <dt className="text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {copy.statsChapters}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
              {edition.stats.totalChapters}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {copy.statsArticles}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
              {edition.stats.totalArticles}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {copy.statsSchedules}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
              {edition.stats.totalSchedules}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              {copy.statsWords}
            </dt>
            <dd className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
              {edition.stats.totalWords.toLocaleString()}
            </dd>
          </div>
        </dl>
      </section>

      {/* Purpose & Core Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
              {copy.purposeHeading}
            </h2>
            {secondaryParagraph && (
              <p className="font-editorial text-base sm:text-[17px] leading-relaxed text-zinc-600 dark:text-zinc-300">
                {secondaryParagraph}
              </p>
            )}
            {edition.foundationalDeclaration && (
              <blockquote className="mt-6 py-5 px-5 border-y border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] rounded-md font-editorial italic text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
                {edition.foundationalDeclaration}
              </blockquote>
            )}
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
                {copy.valuesHeading}
              </h2>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">{copy.valuesSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {edition.coreValues.map((value) => (
                <Link
                  key={value.rank}
                  to={`/constitution/${value.sectionSlug}#${value.headingId}`}
                  className="group p-6 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 rounded-xl shadow-2xs transition-all duration-150 hover:-translate-y-0.5 space-y-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium tracking-widest uppercase text-zinc-400 dark:text-zinc-500 tabular-nums">
                      0{value.rank}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {value.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Hierarchical Architecture Map */}
      <ConstitutionStructureMap edition={edition} />

      {/* Complete Structure Index */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
            {copy.structureHeading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-zinc-500 dark:text-zinc-400">
            {copy.structureSubtitle}
          </p>
        </div>

        <div className="border-t border-zinc-200 dark:border-zinc-800/80 divide-y divide-zinc-200 dark:divide-zinc-800/80">
          {edition.sections.map((section, idx) => (
            <Link
              key={section.id}
              to={`/constitution/${section.slug}`}
              className="group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 hover:bg-zinc-100/80 dark:hover:bg-zinc-900/60 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-lg transition-colors duration-150"
            >
              <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500 tabular-nums w-6 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-editorial text-base sm:text-lg lg:text-xl font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-2 sm:truncate">
                  {section.title}
                </h3>
              </div>

              <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 pl-10 sm:pl-0 shrink-0 tabular-nums">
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
                  className="w-4 h-4 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all"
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
