import { Check, Link2, Share2 } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import {
  createHeadingId,
  findReferenceTarget,
  resolveCrossReference,
} from '@/src/lib/constitutionParser';
import { buildPublicUrl } from '@/src/lib/urlUtils';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { openShareModal, setCopiedAnchorId, type ReaderFontSize } from '@/src/store/uiSlice';
import type { ConstitutionEdition, ConstitutionSection } from '@/src/types/constitution';

interface MarkdownRendererProps {
  section: ConstitutionSection;
  edition: ConstitutionEdition;
  highlightTerm?: string;
  fontSize?: ReaderFontSize;
}

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { children?: ReactNode } }).props;
    return props?.children ? extractNodeText(props.children) : '';
  }
  return '';
}

function extractArticleExcerpt(markdown: string, headingText: string): string {
  const escaped = headingText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`#{2,3}\\s+${escaped}\\s*\\n+([\\s\\S]*?)(?=\\n#{1,3}\\s|$)`);
  const match = markdown.match(regex);
  if (!match) return '';
  const cleaned = match[1]
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length > 220 ? cleaned.slice(0, 217).trim() + '…' : cleaned;
}

const REFERENCE_PATTERN =
  /\b((?:Article|වගන්තිය)\s+\d+|(?:Chapter|පරිච්ඡේදය)\s+[IVXLC]+|(?:Schedule|උපලේඛනය)\s+[IVXLC]+)\b/g;

const FONT_SIZE_CLASSES: Record<ReaderFontSize, string> = {
  sm: 'text-[15.5px] leading-[1.75]',
  md: 'text-[17px] sm:text-[17.5px] leading-[1.8]',
  lg: 'text-[18.5px] sm:text-[19.5px] leading-[1.85]',
};

export function MarkdownRenderer({
  section,
  edition,
  highlightTerm,
  fontSize = 'md',
}: MarkdownRendererProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const copiedAnchorId = useAppSelector((state) => state.ui.copiedAnchorId);

  const seenIds = new Map<string, number>();

  const copyHeadingLink = async (id: string) => {
    const url = buildPublicUrl(`/constitution/${section.slug}#${id}`);
    try {
      await navigator.clipboard.writeText(url);
      dispatch(setCopiedAnchorId(id));
      window.history.replaceState(null, '', `#${id}`);
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => dispatch(setCopiedAnchorId(null)), 1800);
    } catch {
      window.history.replaceState(null, '', `#${id}`);
    }
  };

  const handleShareArticle = (headingText: string, id: string) => {
    const excerpt = extractArticleExcerpt(section.markdown, headingText) || section.plainText.slice(0, 200);
    dispatch(
      openShareModal({
        sectionSlug: section.slug,
        headingId: id,
        title: headingText,
        sectionTitle: section.title,
        excerpt,
      })
    );
  };

  const renderInteractiveText = (text: string): ReactNode => {
    const parts = text.split(REFERENCE_PATTERN);

    return parts.map((part, idx) => {
      if (!part) return null;

      if (/^(?:Article|වගන්තිය|Chapter|පරිච්ඡේදය|Schedule|උපලේඛනය)\s+/i.test(part)) {
        const target = findReferenceTarget(part, edition);
        if (target && (target.sectionSlug !== section.slug || target.headingId)) {
          const dest = target.headingId
            ? `/constitution/${target.sectionSlug}#${target.headingId}`
            : `/constitution/${target.sectionSlug}`;
          return (
            <button
              key={`ref-${idx}`}
              type="button"
              onClick={() => navigate(dest)}
              className="text-blue-700 dark:text-blue-400 underline decoration-blue-600/35 dark:decoration-blue-400/40 underline-offset-4 hover:decoration-blue-700 dark:hover:decoration-blue-300 transition-colors cursor-pointer font-inherit"
            >
              {part}
            </button>
          );
        }
      }

      if (highlightTerm && highlightTerm.trim()) {
        const terms = highlightTerm
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        if (terms.length > 0) {
          const regex = new RegExp(`(${terms.join('|')})`, 'gi');
          const subParts = part.split(regex);
          return (
            <Fragment key={`seg-${idx}`}>
              {subParts.map((sp, j) =>
                terms.some((t) => new RegExp(`^${t}$`, 'i').test(sp)) ? (
                  <mark
                    key={j}
                    className="bg-blue-600/15 dark:bg-blue-400/25 text-zinc-950 dark:text-zinc-50 px-0.5 rounded-xs"
                  >
                    {sp}
                  </mark>
                ) : (
                  <Fragment key={j}>{sp}</Fragment>
                )
              )}
            </Fragment>
          );
        }
      }

      return <Fragment key={`txt-${idx}`}>{part}</Fragment>;
    });
  };

  const transformChildren = (children: ReactNode): ReactNode => {
    if (typeof children === 'string') {
      return renderInteractiveText(children);
    }
    if (Array.isArray(children)) {
      return children.map((child, idx) =>
        typeof child === 'string' ? (
          <Fragment key={idx}>{renderInteractiveText(child)}</Fragment>
        ) : (
          child
        )
      );
    }
    return children;
  };

  return (
    <div
      className={`font-editorial ${FONT_SIZE_CLASSES[fontSize]} text-zinc-800 dark:text-zinc-200 dark:tracking-[0.008em] space-y-5 transition-[font-size] duration-150`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => {
            const text = extractNodeText(children).trim();
            const id = createHeadingId(text, seenIds);
            const isCopied = copiedAnchorId === id;
            return (
              <h2
                id={id}
                data-heading-anchor
                className="group font-editorial text-xl sm:text-2xl lg:text-[26px] font-semibold text-zinc-950 dark:text-zinc-50 pt-8 sm:pt-9 pb-2.5 border-b border-zinc-200 dark:border-zinc-800 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 leading-snug"
              >
                <span className="min-w-0">{text}</span>
                <div className="no-print font-ui shrink-0 flex items-center gap-1 sm:opacity-65 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => copyHeadingLink(id)}
                    aria-label={`Copy link to ${text}`}
                    title={isCopied ? 'Link copied' : 'Copy link to article'}
                    className="h-8 px-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer rounded-md"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                        <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareArticle(text, id)}
                    aria-label={`Share ${text}`}
                    title={`Share ${text}`}
                    className="h-8 px-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer rounded-md"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Share</span>
                  </button>
                </div>
              </h2>
            );
          },
          h3: ({ children }) => {
            const text = extractNodeText(children).trim();
            const id = createHeadingId(text, seenIds);
            const isCopied = copiedAnchorId === id;
            return (
              <h3
                id={id}
                data-heading-anchor
                className="group font-editorial text-lg sm:text-xl font-semibold text-zinc-950 dark:text-zinc-50 pt-6 pb-1 flex items-center justify-between gap-3"
              >
                <span className="min-w-0">{text}</span>
                <div className="no-print font-ui shrink-0 flex items-center gap-1 sm:opacity-65 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => copyHeadingLink(id)}
                    aria-label={`Copy link to ${text}`}
                    title={isCopied ? 'Link copied' : 'Copy link to section'}
                    className="h-8 px-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer rounded-md"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareArticle(text, id)}
                    aria-label={`Share ${text}`}
                    title={`Share ${text}`}
                    className="h-8 px-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer rounded-md"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </h3>
            );
          },
          p: ({ children }) => (
            <p
              className={`text-justify text-zinc-700 dark:text-zinc-300 ${
                section.category === 'preamble' ? 'first-of-type:editorial-dropcap' : ''
              }`}
            >
              {transformChildren(children)}
            </p>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 sm:pl-6 space-y-2.5 text-zinc-700 dark:text-zinc-300 marker:text-zinc-500 dark:marker:text-zinc-400 marker:font-ui marker:text-sm marker:tabular-nums">
              {children}
            </ol>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 sm:pl-6 space-y-2 text-zinc-700 dark:text-zinc-300 marker:text-zinc-400">
              {children}
            </ul>
          ),
          li: ({ children }) => <li className="pl-1 text-justify">{transformChildren(children)}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-7 sm:my-8 py-5 sm:py-6 px-4 sm:px-8 border-y border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 rounded-md text-base sm:text-lg lg:text-xl italic text-justify text-zinc-900 dark:text-zinc-100 leading-relaxed space-y-3">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-zinc-950 dark:text-zinc-50">
              {transformChildren(children)}
            </strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          hr: () => <hr className="my-8 border-0 border-t border-zinc-200 dark:border-zinc-800" />,
          table: ({ children }) => (
            <div className="my-6 max-w-full overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-lg">
              <table className="w-full text-left border-collapse font-ui text-xs sm:text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3 sm:px-4 py-2.5 font-semibold text-zinc-950 dark:text-zinc-50">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-3 sm:px-4 py-2.5 border-t border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300">
              {transformChildren(children)}
            </td>
          ),
          a: ({ href, children }) => {
            if (href) {
              const resolved = resolveCrossReference(href, section.slug, edition);
              if (resolved) {
                const dest = resolved.headingId
                  ? `/constitution/${resolved.sectionSlug}#${resolved.headingId}`
                  : `/constitution/${resolved.sectionSlug}`;
                return (
                  <button
                    type="button"
                    onClick={() => navigate(dest)}
                    className="text-blue-700 dark:text-blue-400 underline underline-offset-4 hover:opacity-80 cursor-pointer"
                  >
                    {children}
                  </button>
                );
              }
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-700 dark:text-blue-400 underline underline-offset-4 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
          code: ({ children }) => (
            <code className="font-mono text-xs sm:text-sm px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 break-words">
              {children}
            </code>
          ),
        }}
      >
        {section.markdown}
      </ReactMarkdown>
    </div>
  );
}
