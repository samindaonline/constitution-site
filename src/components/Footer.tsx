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
          home: 'මුල් පිටුව',
          constitution: 'ආණ්ඩුක්‍රම ව්‍යවස්ථාව',
          about: 'පිළිබඳව',
          version: 'අනුවාදය',
          effective: 'බලාත්මක දිනය',
          editionSwitch: 'භාෂාව',
          note: 'මෙම පොදු සංස්කරණය සත්‍ය Markdown මූලාශ්‍ර ලේඛනවලින් සෘජුවම ප්‍රකාශයට පත් කෙරේ.',
        }
      : {
          home: 'Home',
          constitution: 'Constitution',
          about: 'About',
          version: 'Version',
          effective: 'Effective',
          editionSwitch: 'Edition',
          note: 'Published directly from the canonical Markdown constitutional texts.',
        };

  return (
    <footer className="border-t border-[#E7E2D8] dark:border-[#292522] bg-[#FBF9F5] dark:bg-[#121110] transition-colors mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-editorial text-base font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              {edition.metadata.author}
            </p>
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E] flex flex-wrap items-center gap-x-2 gap-y-1">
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
            <p className="text-xs text-[#78716C] dark:text-[#78716C]">{labels.note}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <nav aria-label="Footer Navigation" className="flex items-center gap-5 text-[#57534E] dark:text-[#A8A29E]">
              <Link to="/" className="hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap">
                {labels.home}
              </Link>
              <Link
                to="/constitution"
                className="hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap"
              >
                {labels.constitution}
              </Link>
              <Link
                to="/about"
                className="hover:text-[#1C1917] dark:hover:text-[#F2EFE9] transition-colors whitespace-nowrap"
              >
                {labels.about}
              </Link>
            </nav>

            {availableLanguages.length > 1 && (
              <div
                role="group"
                aria-label={labels.editionSwitch}
                className="inline-flex items-center p-1 bg-[#F3EFE8] dark:bg-[#1C1A18] border border-[#E7E2D8] dark:border-[#292522] rounded-md"
              >
                <button
                  type="button"
                  onClick={() => dispatch(setLanguage('en'))}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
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
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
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
        </div>
      </div>
    </footer>
  );
}
