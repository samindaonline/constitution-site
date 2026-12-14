import { Check, Link2 } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNavigate } from 'react-router-dom';
import remarkGfm from 'remark-gfm';
import {
  createHeadingId,
  findReferenceTarget,
  resolveCrossReference,
} from '@/src/lib/constitutionParser';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { setCopiedAnchorId } from '@/src/store/uiSlice';
import type { ConstitutionEdition, ConstitutionSection } from '@/src/types/constitution';

interface MarkdownRendererProps {
  section: ConstitutionSection;
  edition: ConstitutionEdition;
  highlightTerm?: string;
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

const REFERENCE_PATTERN = /\b((?:Article|වගන්තිය)\s+\d+|(?:Chapter|පරිච්ඡේදය)\s+[IVXLC]+|(?:Schedule|උපලේඛනය)\s+[IVXLC]+)\b/g;

export function MarkdownRenderer({ section, edition, highlightTerm }: MarkdownRendererProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const copiedAnchorId = useAppSelector((state) => state.ui.copiedAnchorId);

  // Track heading IDs deterministically in render order matching parser
  const seenIds = new Map<string, number>();

  const copyHeadingLink = async (id: string) => {
    const url = `${window.location.origin}/constitution/${section.slug}#${id}`;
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

  const renderInteractiveText = (text: string): ReactNode => {
    // 1. Split by constitutional cross-references (Article N, Chapter IV, Schedule II)
    const parts = text.split(REFERENCE_PATTERN);

    return parts.map((part, idx) => {
      if (!part) return null;

      // Check if part matches a cross-reference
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
              className="text-[#1E3A8A] dark:text-[#60A5FA] underline decoration-[#1E3A8A]/35 dark:decoration-[#60A5FA]/40 underline-offset-4 hover:decoration-[#1E3A8A] dark:hover:decoration-[#60A5FA] transition-colors cursor-pointer font-inherit"
            >
              {part}
            </button>
          );
        }
      }

      // 2. Highlight search term if active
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
                    className="bg-[#1E3A8A]/15 dark:bg-[#60A5FA]/25 text-[#1C1917] dark:text-[#F2EFE9] px-0.5 rounded-xs"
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
    <div className="font-editorial text-[17px] leading-[1.8] text-[#1C1917] dark:text-[#EAE6DF] dark:tracking-[0.008em] space-y-5">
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
                className="group font-editorial text-2xl sm:text-[26px] font-semibold text-[#1C1917] dark:text-[#F2EFE9] pt-8 pb-2 border-b border-[#E7E2D8] dark:border-[#292522] flex items-baseline justify-between gap-3 leading-snug"
              >
                <span>{text}</span>
                <button
                  type="button"
                  onClick={() => copyHeadingLink(id)}
                  aria-label={`Copy link to ${text}`}
                  title={isCopied ? 'Link copied' : 'Copy link to section'}
                  className="no-print font-ui shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#78716C] hover:text-[#1E3A8A] dark:hover:text-[#60A5FA] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer rounded"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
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
                className="group font-editorial text-xl font-semibold text-[#1C1917] dark:text-[#F2EFE9] pt-6 pb-1 flex items-baseline justify-between gap-3"
              >
                <span>{text}</span>
                <button
                  type="button"
                  onClick={() => copyHeadingLink(id)}
                  aria-label={`Copy link to ${text}`}
                  title={isCopied ? 'Link copied' : 'Copy link to section'}
                  className="no-print font-ui shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#78716C] hover:text-[#1E3A8A] dark:hover:text-[#60A5FA] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer rounded"
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </h3>
            );
          },
          p: ({ children }) => (
            <p
              className={`text-[#292524] dark:text-[#E5E0D8] ${
                section.category === 'preamble' ? 'first-of-type:editorial-dropcap' : ''
              }`}
            >
              {transformChildren(children)}
            </p>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-6 space-y-2.5 text-[#292524] dark:text-[#E5E0D8] marker:text-[#57534E] dark:marker:text-[#A8A29E] marker:font-ui marker:text-sm marker:tabular-nums">
              {children}
            </ol>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-6 space-y-2 text-[#292524] dark:text-[#E5E0D8] marker:text-[#78716C]">
              {children}
            </ul>
          ),
          li: ({ children }) => <li className="pl-1">{transformChildren(children)}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-8 py-6 px-4 sm:px-8 border-y border-[#D6CEBE] dark:border-[#36322D] bg-[#F3EFE8]/40 dark:bg-[#1C1A18]/50 text-lg sm:text-xl italic text-[#1C1917] dark:text-[#F2EFE9] leading-relaxed space-y-3">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#1C1917] dark:text-[#F2EFE9]">
              {transformChildren(children)}
            </strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          hr: () => <hr className="my-8 border-0 border-t border-[#E7E2D8] dark:border-[#292522]" />,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto border border-[#E7E2D8] dark:border-[#292522] rounded-md">
              <table className="w-full text-left border-collapse font-ui text-sm">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#F3EFE8] dark:bg-[#1C1A18] border-b border-[#E7E2D8] dark:border-[#292522]">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-2.5 font-semibold text-[#1C1917] dark:text-[#F2EFE9]">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-2.5 border-t border-[#E7E2D8] dark:border-[#292522] text-[#292524] dark:text-[#E5E0D8]">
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
                    className="text-[#1E3A8A] dark:text-[#60A5FA] underline underline-offset-4 hover:opacity-80 cursor-pointer"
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
                className="text-[#1E3A8A] dark:text-[#60A5FA] underline underline-offset-4 hover:opacity-80"
              >
                {children}
              </a>
            );
          },
          code: ({ children }) => (
            <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-[#F3EFE8] dark:bg-[#1C1A18] text-[#1C1917] dark:text-[#F2EFE9]">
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
