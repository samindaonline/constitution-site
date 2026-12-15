import { Check, Copy, Link2, Mail, Quote, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { getEdition } from '@/src/lib/constitutionParser';
import { buildPublicUrl } from '@/src/lib/urlUtils';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { closeShareModal } from '@/src/store/uiSlice';

export function ShareArticleModal() {
  const dispatch = useAppDispatch();
  const shareTarget = useAppSelector((state) => state.ui.shareTarget);
  const language = useAppSelector((state) => state.ui.language);
  const edition = getEdition(language);

  const [copiedType, setCopiedType] = useState<'link' | 'citation' | null>(null);

  useEffect(() => {
    setCopiedType(null);
  }, [shareTarget]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (shareTarget && e.key === 'Escape') {
        e.preventDefault();
        dispatch(closeShareModal());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shareTarget, dispatch]);

  const shareUrl = shareTarget
    ? buildPublicUrl(
        `/constitution/${shareTarget.sectionSlug}${
          shareTarget.headingId ? `#${shareTarget.headingId}` : ''
        }`
      )
    : '';

  const isSi = language === 'si';
  const brandTitle = isSi ? 'සෑම්ගේ සංග්‍රහය' : 'Code of Sam';

  const formattedCitation = shareTarget
    ? `${shareTarget.title}\n${shareTarget.sectionTitle}\n\n"${shareTarget.excerpt}"\n\n— ${brandTitle} (${edition.metadata.title}, v${edition.metadata.version})\n${shareUrl}`
    : '';

  const copyText = async (text: string, type: 'link' | 'citation') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleNativeShare = async () => {
    if (!shareTarget || !canNativeShare) return;
    try {
      await navigator.share({
        title: `${shareTarget.title} — ${brandTitle}`,
        text: shareTarget.excerpt,
        url: shareUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const labels = isSi
    ? {
        heading: 'වගන්තිය හෝ කොටස බෙදාගන්න',
        linkLabel: 'සෘජු සබැඳිය',
        copyLink: 'සබැඳිය පිටපත් කරන්න',
        copied: 'පිටපත් විය',
        copyCitation: 'උපුටා දැක්වීම පිටපත් කරන්න',
        nativeShare: 'උපාංගය හරහා බෙදාගන්න',
        close: 'වසන්න',
      }
    : {
        heading: 'Share Article',
        linkLabel: 'Direct Link',
        copyLink: 'Copy Link',
        copied: 'Copied',
        copyCitation: 'Copy Citation & Excerpt',
        nativeShare: 'Share via Device…',
        close: 'Close',
      };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(
    shareTarget ? `${shareTarget.title} — ${brandTitle}` : ''
  );

  const shareChannels = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(
        shareTarget ? `${shareTarget.title}\n${shareUrl}` : ''
      )}`,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodedText}&body=${encodeURIComponent(formattedCitation)}`,
    },
  ];

  return (
    <AnimatePresence>
      {shareTarget && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={labels.heading}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-zinc-950/45 dark:bg-black/70 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) dispatch(closeShareModal());
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white dark:bg-[#111114] border-t sm:border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-xl shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Share2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="font-editorial text-lg sm:text-xl font-semibold text-zinc-950 dark:text-zinc-50">
                  {labels.heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => dispatch(closeShareModal())}
                aria-label={labels.close}
                className="w-9 h-9 inline-flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Article Preview Card */}
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-1.5">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {shareTarget.sectionTitle}
                </p>
                <p className="font-editorial text-base sm:text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                  {shareTarget.title}
                </p>
                {shareTarget.excerpt && (
                  <p className="font-editorial text-sm text-zinc-600 dark:text-zinc-300 line-clamp-3 leading-relaxed">
                    {shareTarget.excerpt}
                  </p>
                )}
              </div>

              {/* Direct Link Copy Box */}
              <div className="space-y-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {labels.linkLabel}
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 h-11 px-3 flex items-center gap-2 bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg">
                    <Link2 className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      aria-label={labels.linkLabel}
                      className="w-full bg-transparent text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 focus:outline-none truncate"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(shareUrl, 'link')}
                    className="h-11 px-4 inline-flex items-center justify-center gap-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {copiedType === 'link' ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>{labels.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>{labels.copyLink}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Copy Formatted Citation & Native Share */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText(formattedCitation, 'citation')}
                  className="flex-1 h-11 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-zinc-800 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedType === 'citation' ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-600 dark:text-emerald-400">{labels.copied}</span>
                    </>
                  ) : (
                    <>
                      <Quote className="w-4 h-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                      <span>{labels.copyCitation}</span>
                    </>
                  )}
                </button>

                {canNativeShare && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="h-11 px-4 inline-flex items-center justify-center gap-2 text-sm font-medium text-zinc-800 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200/80 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Share2 className="w-4 h-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
                    <span>{labels.nativeShare}</span>
                  </button>
                )}
              </div>

              {/* External Share Channels */}
              <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {shareChannels.map((ch) => (
                  <a
                    key={ch.name}
                    href={ch.href}
                    target={ch.name === 'Email' ? undefined : '_blank'}
                    rel={ch.name === 'Email' ? undefined : 'noopener noreferrer'}
                    className="h-10 px-3 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-lg transition-colors"
                  >
                    {ch.name === 'Email' && <Mail className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{ch.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
