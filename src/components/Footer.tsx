import { Link } from 'react-router-dom';
import { getAvailableLanguages, getEdition } from '@/src/lib/constitutionParser';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { setLanguage } from '@/src/store/uiSlice';

export function Footer() {
  const dispatch = useAppDispatch();
  const language = useAppSelector((state) => state.ui.language);
  const edition = getEdition(language);
  const availableLanguages = getAvailableLanguages();

  const labels =
    language === 'si'
      ? {
          brand: 'සෑම්ගේ සංග්‍රහය (Code of Sam)',
          home: 'මුල් පිටුව',
          constitution: 'සංග්‍රහය',
          about: 'පිළිබඳව',
          version: 'සංස්කරණය',
          effective: 'බලාත්මක දිනය',
          editionSwitch: 'භාෂාව',
          note: 'මෙම පොදු සංස්කරණය සත්‍ය Markdown මූලාශ්‍ර ලේඛනවලින් සෘජුවම ප්‍රකාශයට පත් කෙරේ.',
        }
      : {
          brand: 'Code of Sam',
          home: 'Home',
          constitution: 'The Code',
          about: 'About',
          version: 'Version',
          effective: 'Effective',
          editionSwitch: 'Edition',
          note: 'Published directly from the canonical Markdown constitutional texts.',
        };

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#09090B] transition-colors mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-editorial text-base font-semibold text-zinc-950 dark:text-zinc-50">
              {labels.brand} · {edition.metadata.author.replace(/Mahamarakkalage\s+/gi, '').replace(/මහාමාරක්කලගේ\s+/g, '')}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{edition.metadata.documentLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {labels.version} {edition.metadata.version}
              </span>
              {edition.metadata.effectiveDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {labels.effective} {edition.metadata.effectiveDate}
                  </span>
                </>
              )}
            </p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500">{labels.note}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <nav aria-label="Footer Navigation" className="flex items-center gap-5 text-zinc-600 dark:text-zinc-400">
              <Link to="/" className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors whitespace-nowrap">
                {labels.home}
              </Link>
              <Link
                to="/constitution"
                className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors whitespace-nowrap"
              >
                {labels.constitution}
              </Link>
              <Link
                to="/about"
                className="hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors whitespace-nowrap"
              >
                {labels.about}
              </Link>
            </nav>

            {availableLanguages.length > 1 && (
              <div
                role="group"
                aria-label={labels.editionSwitch}
                className="inline-flex items-center p-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('en'))}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('si'))}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    language === 'si'
                      ? 'bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50'
                  }`}
                >
                  සිංහල
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
