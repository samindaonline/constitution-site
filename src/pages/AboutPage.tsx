import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { getEdition } from '@/src/lib/constitutionParser';
import { useAppSelector } from '@/src/store';

export function AboutPage() {
  const language = useAppSelector((state) => state.ui.language);
  const edition = getEdition(language);

  useDocumentMeta({
    title:
      language === 'si'
        ? `පිළිබඳව — ${edition.metadata.documentLabel}`
        : `About — ${edition.metadata.title}`,
    description:
      language === 'si'
        ? 'මෙම පුද්ගලික ආණ්ඩුක්‍රම ව්‍යවස්ථාවේ අරමුණ, ව්‍යුහය, සංශෝධන ක්‍රමවේදය සහ ප්‍රකාශන ක්‍රමය පිළිබඳ විස්තර.'
        : `Background, purpose, normative hierarchy, and amendment framework of the ${edition.metadata.title}.`,
    lang: language,
  });

  const isSi = language === 'si';

  return (
    <div className="bg-[#FAFAFA] dark:bg-[#09090B] transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14"
      >
        {/* Header */}
        <header className="space-y-4 pb-10 border-b border-zinc-200 dark:border-zinc-800/80">
          <p className="text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            {isSi ? 'පසුබිම සහ පාලන රාමුව' : 'Background & Constitutional Architecture'}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 text-balance">
            {isSi ? 'මෙම ආණ්ඩුක්‍රම ව්‍යවස්ථාව පිළිබඳව' : 'About This Constitution'}
          </h1>
          <p className="font-editorial text-lg leading-relaxed text-zinc-600 dark:text-zinc-300 max-w-2xl">
            {isSi
              ? 'තර්කය, ස්වභාවිකත්වය, ආත්ම ගෞරවය සහ අඛණ්ඩ ස්වයං-පාලනය මත පදනම් වූ ජීවමාන පුද්ගලික රාමුවක් ලෙස මෙම ලේඛනය ප්‍රකාශයට පත් කෙරේ.'
              : 'Published as a transparent, living personal charter organizing thought, conduct, governance, and lifelong development under clear normative principles.'}
          </p>
        </header>

        {/* Document Specification */}
        <section aria-labelledby="doc-meta-heading" className="space-y-5">
          <h2
            id="doc-meta-heading"
            className="font-editorial text-2xl font-semibold text-zinc-950 dark:text-zinc-50"
          >
            {isSi ? 'ලේඛන තොරතුරු' : 'Document Specification'}
          </h2>
          <dl className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {isSi ? 'කතුවරයා සහ විෂය' : 'Author & Subject'}
              </dt>
              <dd className="sm:col-span-2 text-sm font-medium text-zinc-950 dark:text-zinc-50">
                {edition.metadata.author} ({edition.metadata.subject})
              </dd>
            </div>
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {isSi ? 'අනුවාදය සහ තත්ත්වය' : 'Version & Status'}
              </dt>
              <dd className="sm:col-span-2 text-sm text-zinc-950 dark:text-zinc-50 tabular-nums">
                {edition.metadata.version} · {edition.metadata.status}
              </dd>
            </div>
            {edition.metadata.effectiveDate && (
              <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {isSi ? 'බලාත්මක දිනය' : 'Effective Date'}
                </dt>
                <dd className="sm:col-span-2 text-sm text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {edition.metadata.effectiveDate}
                </dd>
              </div>
            )}
            <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <dt className="text-xs uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {isSi ? 'විෂය පථය' : 'Scope & Authority'}
              </dt>
              <dd className="sm:col-span-2 text-sm text-zinc-600 dark:text-zinc-300 tabular-nums">
                {edition.stats.totalChapters} {isSi ? 'පරිච්ඡේද' : 'Chapters'} ·{' '}
                {edition.stats.totalArticles} {isSi ? 'වගන්ති' : 'Articles'} ·{' '}
                {edition.stats.totalSchedules} {isSi ? 'උපලේඛන' : 'Schedules'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Purpose & Background */}
        <section className="space-y-5 font-editorial text-[17px] leading-[1.8] text-zinc-700 dark:text-zinc-300">
          <h2 className="font-editorial text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            {isSi ? 'අරමුණ සහ පසුබිම' : 'Purpose & Constitutional Philosophy'}
          </h2>
          {edition.preambleExcerpt.slice(0, 4).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </section>

        {/* Twelve Foundational Principles from Article 109 */}
        {edition.foundationalSummary.length > 0 && (
          <section className="space-y-6 pt-6 border-t border-zinc-200 dark:border-zinc-800/80">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-editorial text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
                {isSi ? 'මූලික සාරාංශය (වගන්තිය 109)' : 'Foundational Summary (Article 109)'}
              </h2>
              <Link
                to="/constitution/chapter-xiii#article-109"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline underline-offset-4"
              >
                <span>{isSi ? 'සම්පූර්ණ පරිච්ඡේදය කියවන්න' : 'Read Chapter XIII'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              {edition.foundationalSummary.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-baseline gap-3 py-2.5 border-b border-zinc-200/80 dark:border-zinc-800/80 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300"
                >
                  <span className="font-ui text-xs font-medium text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0 w-5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-editorial text-base">{item}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Markdown Publishing Architecture Note */}
        <section className="p-6 sm:p-8 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xs space-y-3">
          <h2 className="font-editorial text-xl font-semibold text-zinc-950 dark:text-zinc-50">
            {isSi ? 'Markdown මූලාශ්‍ර ප්‍රකාශන ක්‍රමය' : 'Single-Source Markdown Publishing'}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {isSi
              ? 'මෙම වෙබ් අඩවියේ සියලුම පරිච්ඡේද, වගන්ති, උපලේඛන, සෙවුම් සුචි සහ සංඛ්‍යාලේඛන Markdown (.md) ගොනු වලින් ස්වයංක්‍රීයව ජනනය කෙරේ. මුල් අන්තර්ගතය කිසිදු වෙනසකින් තොරව සංරක්ෂණය කර ඇත.'
              : 'Every chapter, article, schedule, search index, and structural count on this site is dynamically parsed from the canonical Markdown files without modifying the original constitutional text. Adding or updating sections requires only editing the source Markdown documents.'}
          </p>
          <div className="pt-2">
            <Link
              to="/constitution"
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline underline-offset-4"
            >
              <span>{isSi ? 'ව්‍යවස්ථාව කියවීම ආරම්භ කරන්න' : 'Open the Constitution Reader'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </motion.div>
    </div>
  );
}
