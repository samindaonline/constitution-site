import { BookOpen, Download, FileText, Printer, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { getEdition } from '@/src/lib/constitutionParser';
import { exportFullConstitutionPdf, exportSectionPdf } from '@/src/lib/pdfExporter';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { closeExportModal, setPrintScope, type ExportScope } from '@/src/store/uiSlice';

export function ExportPdfModal() {
  const dispatch = useAppDispatch();
  const exportModalOpen = useAppSelector((state) => state.ui.exportModalOpen);
  const printScope = useAppSelector((state) => state.ui.printScope);
  const language = useAppSelector((state) => state.ui.language);
  const activeSectionSlug = useAppSelector((state) => state.constitution.activeSectionSlug);

  const [generating, setGenerating] = useState(false);

  const edition = getEdition(language);
  const activeSection =
    edition.sections.find((s) => s.slug === activeSectionSlug) ?? edition.sections[0];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (exportModalOpen && e.key === 'Escape') {
        e.preventDefault();
        dispatch(closeExportModal());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportModalOpen, dispatch]);

  const handleDirectPdfDownload = () => {
    setGenerating(true);
    setTimeout(() => {
      try {
        if (printScope === 'full') {
          exportFullConstitutionPdf(edition);
        } else if (activeSection) {
          exportSectionPdf(activeSection, edition);
        }
      } finally {
        setGenerating(false);
        dispatch(closeExportModal());
      }
    }, 30);
  };

  const handleBrowserPrint = () => {
    dispatch(closeExportModal());
    setTimeout(() => {
      window.print();
    }, 180);
  };

  const isSi = language === 'si';

  const copy = isSi
    ? {
        title: 'PDF ලෙස බාගත කරන්න හෝ මුද්‍රණය කරන්න',
        subtitle:
          'නොබැඳිව කියවීම සඳහා සම්පූර්ණ ආණ්ඩුක්‍රම ව්‍යවස්ථාව හෝ වත්මන් පරිච්ඡේදය අපනයනය කරන්න.',
        scopeLabel: 'අපනයන විෂය පථය',
        currentChapter: 'වත්මන් කොටස',
        entireConstitution: 'සම්පූර්ණ ආණ්ඩුක්‍රම ව්‍යවස්ථාව',
        entireDesc: `පිටු කවරය, පටුන, පරිච්ඡේද ${edition.stats.totalChapters}, වගන්ති ${edition.stats.totalArticles}, සහ උපලේඛන ${edition.stats.totalSchedules}`,
        printBtn: 'මුද්‍රණය / PDF ලෙස සුරකින්න (සිංහල සඳහා නිර්දේශිතයි)',
        printHint:
          'සිංහල අකුරු සහ සම්පූර්ණ මුද්‍රණ සැලැස්ම සඳහා බ්‍රවුසරයේ "Save as PDF" භාවිත කරන්න.',
        downloadBtn: 'PDF ගොනුව බාගත කරන්න (English)',
        close: 'වසන්න',
      }
    : {
        title: 'Export & Download PDF',
        subtitle:
          'Save an offline copy formatted with archival typography, page numbers, and structured headings.',
        scopeLabel: 'Choose what to export',
        currentChapter: 'Current Chapter / Section',
        entireConstitution: 'Entire Constitution',
        entireDesc: `Title page, Table of Contents, all ${edition.stats.totalChapters} Chapters, ${edition.stats.totalArticles} Articles & ${edition.stats.totalSchedules} Schedules`,
        printBtn: 'Print / Save as PDF (Vector Layout)',
        printHint: 'Opens browser print dialog with A4 book margins and full Unicode fonts.',
        downloadBtn: generating ? 'Generating PDF…' : 'Download PDF File (.pdf)',
        close: 'Close',
      };

  const scopeOptions: Array<{
    value: ExportScope;
    title: string;
    detail: string;
    icon: typeof FileText;
  }> = [
    {
      value: 'section',
      title: copy.currentChapter,
      detail: activeSection?.title ?? '',
      icon: FileText,
    },
    {
      value: 'full',
      title: copy.entireConstitution,
      detail: copy.entireDesc,
      icon: BookOpen,
    },
  ];

  return (
    <AnimatePresence>
      {exportModalOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={copy.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-zinc-950/45 dark:bg-black/70 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) dispatch(closeExportModal());
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111114] border-t sm:border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-xl shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-editorial text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                  {copy.title}
                </h2>
                <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {copy.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dispatch(closeExportModal())}
                aria-label={copy.close}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-md cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {copy.scopeLabel}
                </p>

                <div className="grid grid-cols-1 gap-2.5">
                  {scopeOptions.map((opt) => {
                    const Icon = opt.icon;
                    const selected = printScope === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => dispatch(setPrintScope(opt.value))}
                        className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                          selected
                            ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500 dark:border-blue-500/70'
                            : 'bg-zinc-50/60 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            selected ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-400'
                          }`}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                            {opt.title}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                            {opt.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                {!isSi && (
                  <button
                    type="button"
                    disabled={generating}
                    onClick={handleDirectPdfDownload}
                    className="w-full h-11 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-xs transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.downloadBtn}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleBrowserPrint}
                  className={`w-full h-11 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    isSi
                      ? 'text-white bg-blue-600 hover:bg-blue-700 shadow-xs'
                      : 'text-zinc-800 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.printBtn}</span>
                </button>

                <p className="text-[11px] text-center text-zinc-400 dark:text-zinc-500">
                  {copy.printHint}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
