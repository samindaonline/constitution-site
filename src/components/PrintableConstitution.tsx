import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { getEdition } from '@/src/lib/constitutionParser';
import { useAppSelector } from '@/src/store';

/**
 * Hidden on screen; rendered strictly during browser print when printScope === 'full'
 * so readers can save a beautifully formatted offline PDF of the entire Constitution
 * in either English or Sinhala with full Unicode vector fonts.
 */
export function PrintableConstitution() {
  const language = useAppSelector((state) => state.ui.language);
  const printScope = useAppSelector((state) => state.ui.printScope);
  const edition = getEdition(language);

  if (printScope !== 'full') {
    return null;
  }

  const isSi = language === 'si';

  return (
    <div className="hidden print:block bg-white text-zinc-950 font-editorial">
      {/* Cover Page */}
      <section className="min-h-[245mm] flex flex-col justify-between py-10 border-b border-zinc-300">
        <div className="space-y-6 pt-12 text-center">
          <p className="font-ui text-xs tracking-[0.2em] uppercase text-zinc-500">
            {edition.metadata.documentLabel} · {isSi ? 'සංස්කරණය' : 'Version'}{' '}
            {edition.metadata.version} · {edition.metadata.status}
          </p>
          <h1 className="text-4xl font-semibold tracking-tight leading-tight text-zinc-950 max-w-xl mx-auto">
            {isSi ? 'සෑම්ගේ සංග්‍රහය' : 'Code of Sam'}
          </h1>
          <p className="text-lg font-medium text-zinc-700 max-w-xl mx-auto">
            {edition.metadata.title}
          </p>
          <div className="w-16 h-0.5 bg-blue-700 mx-auto" />
          {edition.preambleExcerpt[0] && (
            <p className="text-base italic text-zinc-600 max-w-lg mx-auto leading-relaxed pt-4">
              {edition.preambleExcerpt[0]}
            </p>
          )}
        </div>

        <dl className="border border-zinc-200 rounded-md p-6 grid grid-cols-2 gap-4 font-ui text-xs">
          <div>
            <dt className="uppercase tracking-wider text-zinc-500">
              {isSi ? 'කතුවරයා සහ විෂය' : 'Author & Subject'}
            </dt>
            <dd className="mt-1 font-medium text-zinc-950">
              {edition.metadata.author} ({edition.metadata.subject})
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wider text-zinc-500">
              {isSi ? 'බලාත්මක දිනය' : 'Effective Date'}
            </dt>
            <dd className="mt-1 font-medium text-zinc-950">
              {edition.metadata.effectiveDate || '—'}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wider text-zinc-500">
              {isSi ? 'ව්‍යුහය' : 'Structure'}
            </dt>
            <dd className="mt-1 font-medium text-zinc-950">
              {edition.stats.totalChapters} {isSi ? 'පරිච්ඡේද' : 'Chapters'} ·{' '}
              {edition.stats.totalArticles} {isSi ? 'වගන්ති' : 'Articles'} ·{' '}
              {edition.stats.totalSchedules} {isSi ? 'උපලේඛන' : 'Schedules'}
            </dd>
          </div>
          <div>
            <dt className="uppercase tracking-wider text-zinc-500">
              {isSi ? 'සංස්කරණය' : 'Edition'}
            </dt>
            <dd className="mt-1 font-medium text-zinc-950">{edition.languageLabel}</dd>
          </div>
        </dl>
      </section>

      {/* Table of Contents */}
      <section className="print-page-break py-6">
        <h2 className="text-2xl font-semibold pb-3 mb-6 border-b border-zinc-300">
          {isSi ? 'පටුන' : 'Table of Contents'}
        </h2>
        <div className="divide-y divide-zinc-200 font-ui text-sm">
          {edition.sections.map((section, idx) => (
            <div key={section.id} className="py-2 flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="text-xs text-zinc-400 tabular-nums w-6">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-editorial text-base text-zinc-900">{section.title}</span>
              </div>
              {section.articleRange && (
                <span className="text-xs text-zinc-500 tabular-nums shrink-0">
                  {isSi ? 'වගන්ති' : 'Articles'} {section.articleRange}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Every Section in Order */}
      {edition.sections.map((section) => (
        <section key={section.id} className="print-page-break py-4">
          <p className="font-ui text-[10px] uppercase tracking-widest text-zinc-500 mb-1">
            {edition.metadata.documentLabel} · v{edition.metadata.version}
            {section.articleRange ? ` · ${isSi ? 'වගන්ති' : 'Articles'} ${section.articleRange}` : ''}
          </p>
          <h1 className="text-2xl font-semibold pb-3 mb-6 border-b border-zinc-300 text-zinc-950">
            {section.title}
          </h1>

          <div className="text-[11pt] leading-[1.7] text-zinc-900 space-y-4">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h2: ({ children }) => (
                  <h2 className="text-lg font-semibold pt-5 pb-1.5 border-b border-zinc-200 text-zinc-950">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-base font-semibold pt-3 text-zinc-900">{children}</h3>
                ),
                p: ({ children }) => <p className="text-justify text-zinc-800">{children}</p>,
                ol: ({ children }) => (
                  <ol className="list-decimal pl-6 space-y-1.5 text-zinc-800">{children}</ol>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc pl-6 space-y-1 text-zinc-800">{children}</ul>
                ),
                li: ({ children }) => <li className="text-justify">{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote className="my-5 py-4 px-6 border-y border-zinc-300 bg-zinc-50 italic text-justify text-zinc-900">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <table className="w-full text-left border-collapse border border-zinc-300 text-xs my-4">
                    {children}
                  </table>
                ),
                th: ({ children }) => (
                  <th className="p-2 border border-zinc-300 bg-zinc-100 font-semibold">{children}</th>
                ),
                td: ({ children }) => <td className="p-2 border border-zinc-300">{children}</td>,
              }}
            >
              {section.markdown}
            </ReactMarkdown>
          </div>
        </section>
      ))}
    </div>
  );
}
