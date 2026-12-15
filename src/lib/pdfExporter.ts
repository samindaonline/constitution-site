import { jsPDF } from 'jspdf';
import type { ConstitutionEdition, ConstitutionSection } from '@/src/types/constitution';

const PAGE_WIDTH = 210; // A4 mm
const PAGE_HEIGHT = 297;
const MARGIN_X = 22;
const MARGIN_TOP = 24;
const MARGIN_BOTTOM = 22;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const MAX_Y = PAGE_HEIGHT - MARGIN_BOTTOM;

/**
 * Sanitizes Unicode punctuation and strips/transliterates non-WinAnsi characters
 * so built-in jsPDF Type1 fonts render cleanly without glyph corruption.
 */
function sanitizeForPdfFont(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[\u2014\u2015]/g, ' -- ')
    .replace(/[\u2013]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ')
    // Transliterate known Pali phrase in Article 16(4) for WinAnsi PDF fallback
    .replace(/අත්තදීපා විහරථ/g, 'Attadipa Viharatha')
    // Strip any remaining characters outside basic Latin + Latin-1 range
    .replace(/[^\x20-\xFF]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

interface TocEntry {
  title: string;
  meta: string;
  pageNumber: number;
}

class ConstitutionPdfBuilder {
  private doc: jsPDF;
  private y = MARGIN_TOP;
  private pageHeaderTitles: Map<number, string> = new Map();

  constructor() {
    this.doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
  }

  private addNewPage(headerLabel?: string) {
    this.doc.addPage();
    this.y = MARGIN_TOP;
    if (headerLabel) {
      this.pageHeaderTitles.set(this.doc.getNumberOfPages(), headerLabel);
    }
  }

  private ensureSpace(requiredHeight: number, headerLabel?: string) {
    if (this.y + requiredHeight > MAX_Y) {
      this.addNewPage(headerLabel);
    }
  }

  public renderCoverPage(edition: ConstitutionEdition) {
    const centerX = PAGE_WIDTH / 2;

    // Subtle top rule
    this.doc.setDrawColor(212, 212, 216);
    this.doc.setLineWidth(0.3);
    this.doc.line(MARGIN_X, 34, PAGE_WIDTH - MARGIN_X, 34);

    // Kicker
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(9);
    this.doc.setTextColor(113, 113, 122);
    this.doc.text(
      sanitizeForPdfFont(
        `${edition.metadata.documentLabel.toUpperCase()}  ·  VERSION ${edition.metadata.version}  ·  ${edition.metadata.status.toUpperCase()}`
      ),
      centerX,
      46,
      { align: 'center' }
    );

    // Main Title
    this.doc.setFont('times', 'bold');
    this.doc.setFontSize(30);
    this.doc.setTextColor(24, 24, 27);
    this.doc.text('CODE OF SAM', centerX, 74, { align: 'center' });

    this.doc.setFont('times', 'normal');
    this.doc.setFontSize(14);
    this.doc.setTextColor(82, 82, 91);
    const titleLines = this.doc.splitTextToSize(
      sanitizeForPdfFont(edition.metadata.title),
      CONTENT_WIDTH - 12
    );
    let titleY = 88;
    for (const line of titleLines) {
      this.doc.text(line, centerX, titleY, { align: 'center' });
      titleY += 8;
    }

    // Accent bar
    this.doc.setDrawColor(37, 99, 235);
    this.doc.setLineWidth(0.8);
    this.doc.line(centerX - 18, titleY + 6, centerX + 18, titleY + 6);

    // Preamble opening quote
    if (edition.preambleExcerpt[0]) {
      this.doc.setFont('times', 'italic');
      this.doc.setFontSize(11.5);
      this.doc.setTextColor(82, 82, 91);
      const leadLines = this.doc.splitTextToSize(
        sanitizeForPdfFont(edition.preambleExcerpt[0]),
        CONTENT_WIDTH - 24
      );
      let leadY = titleY + 24;
      for (const line of leadLines) {
        this.doc.text(line, centerX, leadY, { align: 'center' });
        leadY += 6;
      }
    }

    // Metadata box at bottom of cover
    const boxY = 205;
    this.doc.setDrawColor(228, 228, 231);
    this.doc.setFillColor(250, 250, 250);
    this.doc.roundedRect(MARGIN_X, boxY, CONTENT_WIDTH, 48, 2, 2, 'FD');

    const rows: Array<[string, string]> = [
      ['Author & Subject', `${edition.metadata.author} (${edition.metadata.subject})`],
      ['Version & Status', `${edition.metadata.version} · ${edition.metadata.status}`],
      ['Effective Date', edition.metadata.effectiveDate || 'Foundational'],
      [
        'Structure',
        `${edition.stats.totalChapters} Chapters · ${edition.stats.totalArticles} Articles · ${edition.stats.totalSchedules} Schedules`,
      ],
    ];

    let rowY = boxY + 11;
    for (const [label, val] of rows) {
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(8.5);
      this.doc.setTextColor(113, 113, 122);
      this.doc.text(label.toUpperCase(), MARGIN_X + 8, rowY);

      this.doc.setFont('times', 'normal');
      this.doc.setFontSize(10.5);
      this.doc.setTextColor(24, 24, 27);
      this.doc.text(sanitizeForPdfFont(val), MARGIN_X + 48, rowY);
      rowY += 10;
    }

    // Bottom colophon
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(8.5);
    this.doc.setTextColor(161, 161, 170);
    this.doc.text('Public Digital Edition · Formatted for Offline Reading', centerX, 274, {
      align: 'center',
    });
  }

  public renderSection(
    section: ConstitutionSection,
    edition: ConstitutionEdition,
    startOnNewPage: boolean
  ): number {
    const headerTitle = sanitizeForPdfFont(section.shortTitle);

    if (startOnNewPage) {
      this.addNewPage(headerTitle);
    } else {
      this.pageHeaderTitles.set(this.doc.getNumberOfPages(), headerTitle);
    }

    const startPage = this.doc.getNumberOfPages();

    // Section Kicker (when single chapter export or top of section)
    this.doc.setFont('helvetica', 'bold');
    this.doc.setFontSize(8);
    this.doc.setTextColor(37, 99, 235);
    const metaParts = [edition.metadata.documentLabel, `v${edition.metadata.version}`];
    if (section.articleRange) metaParts.push(`Articles ${section.articleRange}`);
    this.doc.text(sanitizeForPdfFont(metaParts.join('  ·  ')).toUpperCase(), MARGIN_X, this.y);
    this.y += 7;

    // Section H1 Title
    this.doc.setFont('times', 'bold');
    this.doc.setFontSize(18);
    this.doc.setTextColor(9, 9, 11);
    const titleLines = this.doc.splitTextToSize(sanitizeForPdfFont(section.title), CONTENT_WIDTH);
    for (const line of titleLines) {
      this.ensureSpace(9, headerTitle);
      this.doc.text(line, MARGIN_X, this.y);
      this.y += 7.5;
    }

    this.doc.setDrawColor(228, 228, 231);
    this.doc.setLineWidth(0.35);
    this.doc.line(MARGIN_X, this.y + 1, PAGE_WIDTH - MARGIN_X, this.y + 1);
    this.y += 9;

    // Parse Markdown lines cleanly
    const lines = section.markdown.replace(/\r\n/g, '\n').split('\n');
    let i = 0;
    while (i < lines.length) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();

      if (!trimmed) {
        this.y += 2.5;
        i++;
        continue;
      }

      // Horizontal Rule
      if (/^-{3,}$/.test(trimmed)) {
        this.ensureSpace(6, headerTitle);
        this.doc.setDrawColor(228, 228, 231);
        this.doc.setLineWidth(0.25);
        this.doc.line(MARGIN_X, this.y + 2, PAGE_WIDTH - MARGIN_X, this.y + 2);
        this.y += 6;
        i++;
        continue;
      }

      // H2 Heading (Articles / DEFCON / Schedule sections)
      if (trimmed.startsWith('## ')) {
        const headingText = sanitizeForPdfFont(trimmed.slice(3));
        this.doc.setFont('times', 'bold');
        this.doc.setFontSize(12.5);
        const hLines = this.doc.splitTextToSize(headingText, CONTENT_WIDTH);
        // Orphan prevention: ensure heading + at least 2 lines of next paragraph fit
        this.ensureSpace(hLines.length * 6 + 16, headerTitle);

        this.y += 4;
        this.doc.setTextColor(9, 9, 11);
        for (const hl of hLines) {
          this.doc.text(hl, MARGIN_X, this.y);
          this.y += 5.5;
        }
        this.doc.setDrawColor(235, 235, 238);
        this.doc.setLineWidth(0.2);
        this.doc.line(MARGIN_X, this.y, PAGE_WIDTH - MARGIN_X, this.y);
        this.y += 4.5;
        i++;
        continue;
      }

      // H3 Heading
      if (trimmed.startsWith('### ')) {
        const headingText = sanitizeForPdfFont(trimmed.slice(4));
        this.doc.setFont('times', 'bold');
        this.doc.setFontSize(11);
        const hLines = this.doc.splitTextToSize(headingText, CONTENT_WIDTH);
        this.ensureSpace(hLines.length * 5.5 + 12, headerTitle);

        this.y += 2.5;
        this.doc.setTextColor(39, 39, 42);
        for (const hl of hLines) {
          this.doc.text(hl, MARGIN_X, this.y);
          this.y += 5;
        }
        this.y += 2;
        i++;
        continue;
      }

      // Blockquote (collect consecutive > lines)
      if (trimmed.startsWith('>')) {
        const quoteParagraphs: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          const qLine = lines[i].trim().replace(/^>\s?/, '').trim();
          if (qLine) quoteParagraphs.push(sanitizeForPdfFont(qLine));
          i++;
        }

        if (quoteParagraphs.length > 0) {
          this.doc.setFont('times', 'italic');
          this.doc.setFontSize(10.5);
          const wrappedBlocks = quoteParagraphs.map((qp) =>
            this.doc.splitTextToSize(qp, CONTENT_WIDTH - 14)
          );
          const totalLines = wrappedBlocks.reduce((acc, b) => acc + b.length, 0);
          const blockHeight = totalLines * 5.2 + wrappedBlocks.length * 2 + 8;

          this.ensureSpace(blockHeight + 4, headerTitle);
          this.y += 2;

          this.doc.setFillColor(248, 248, 250);
          this.doc.setDrawColor(228, 228, 231);
          this.doc.rect(MARGIN_X, this.y, CONTENT_WIDTH, blockHeight, 'F');
          this.doc.line(MARGIN_X, this.y, PAGE_WIDTH - MARGIN_X, this.y);
          this.doc.line(
            MARGIN_X,
            this.y + blockHeight,
            PAGE_WIDTH - MARGIN_X,
            this.y + blockHeight
          );

          this.y += 6;
          this.doc.setTextColor(39, 39, 42);
          for (const block of wrappedBlocks) {
            for (const ql of block) {
              this.doc.text(ql, MARGIN_X + 7, this.y);
              this.y += 5.2;
            }
            this.y += 2;
          }
          this.y += 4;
        }
        continue;
      }

      // Nested bullet / subclause list (- (a) ..., - **Term** ...)
      const bulletMatch = rawLine.match(/^(\s*)[-*]\s+(.+)$/);
      if (bulletMatch) {
        const indentSpaces = bulletMatch[1].length;
        const extraIndent = indentSpaces >= 2 ? 12 : 6;
        const cleanText = sanitizeForPdfFont(bulletMatch[2]);
        this.doc.setFont('times', 'normal');
        this.doc.setFontSize(10.2);
        this.doc.setTextColor(39, 39, 42);

        const itemWidth = CONTENT_WIDTH - extraIndent - 4;
        const wrapped = this.doc.splitTextToSize(cleanText, itemWidth);
        this.ensureSpace(wrapped.length * 4.9 + 2, headerTitle);

        this.doc.text('*', MARGIN_X + extraIndent - 3.5, this.y);
        for (const wl of wrapped) {
          this.ensureSpace(5, headerTitle);
          this.doc.text(wl, MARGIN_X + extraIndent, this.y);
          this.y += 4.9;
        }
        this.y += 1;
        i++;
        continue;
      }

      // Numbered clause (1. ..., 2. ...)
      const numMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
      if (numMatch) {
        const numLabel = `${numMatch[1]}.`;
        const cleanText = sanitizeForPdfFont(numMatch[2]);
        this.doc.setFont('times', 'normal');
        this.doc.setFontSize(10.5);
        this.doc.setTextColor(39, 39, 42);

        const numIndent = 7;
        const wrapped = this.doc.splitTextToSize(cleanText, CONTENT_WIDTH - numIndent);
        this.ensureSpace(wrapped.length * 5 + 2, headerTitle);

        this.doc.setFont('helvetica', 'bold');
        this.doc.setFontSize(9);
        this.doc.setTextColor(113, 113, 122);
        this.doc.text(numLabel, MARGIN_X, this.y);

        this.doc.setFont('times', 'normal');
        this.doc.setFontSize(10.5);
        this.doc.setTextColor(39, 39, 42);
        for (const wl of wrapped) {
          this.ensureSpace(5.2, headerTitle);
          this.doc.text(wl, MARGIN_X + numIndent, this.y);
          this.y += 5;
        }
        this.y += 1.5;
        i++;
        continue;
      }

      // Standard paragraph
      const cleanParagraph = sanitizeForPdfFont(trimmed);
      this.doc.setFont('times', 'normal');
      this.doc.setFontSize(10.5);
      this.doc.setTextColor(39, 39, 42);
      const pLines = this.doc.splitTextToSize(cleanParagraph, CONTENT_WIDTH);
      for (const pl of pLines) {
        this.ensureSpace(5.2, headerTitle);
        this.doc.text(pl, MARGIN_X, this.y);
        this.y += 5.1;
      }
      this.y += 2;
      i++;
    }

    return startPage;
  }

  public reserveTocPages(count: number): number[] {
    const pages: number[] = [];
    for (let i = 0; i < count; i++) {
      this.addNewPage('Table of Contents');
      pages.push(this.doc.getNumberOfPages());
    }
    return pages;
  }

  public fillTocPages(tocPageNumbers: number[], entries: TocEntry[]) {
    let pageIdx = 0;
    this.doc.setPage(tocPageNumbers[pageIdx]);
    let tocY = MARGIN_TOP;

    this.doc.setFont('times', 'bold');
    this.doc.setFontSize(18);
    this.doc.setTextColor(9, 9, 11);
    this.doc.text('Table of Contents', MARGIN_X, tocY);
    tocY += 8;

    this.doc.setDrawColor(228, 228, 231);
    this.doc.setLineWidth(0.35);
    this.doc.line(MARGIN_X, tocY, PAGE_WIDTH - MARGIN_X, tocY);
    tocY += 10;

    for (const entry of entries) {
      if (tocY > MAX_Y - 8 && pageIdx + 1 < tocPageNumbers.length) {
        pageIdx++;
        this.doc.setPage(tocPageNumbers[pageIdx]);
        tocY = MARGIN_TOP;
      }

      this.doc.setFont('times', 'normal');
      this.doc.setFontSize(10.5);
      this.doc.setTextColor(24, 24, 27);
      const title = sanitizeForPdfFont(entry.title);
      const truncatedTitle = title.length > 64 ? title.slice(0, 62) + '...' : title;
      this.doc.text(truncatedTitle, MARGIN_X, tocY);

      if (entry.meta) {
        this.doc.setFont('helvetica', 'normal');
        this.doc.setFontSize(8);
        this.doc.setTextColor(113, 113, 122);
        this.doc.text(sanitizeForPdfFont(entry.meta), PAGE_WIDTH - MARGIN_X - 18, tocY, {
          align: 'right',
        });
      }

      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(9.5);
      this.doc.setTextColor(37, 99, 235);
      this.doc.text(String(entry.pageNumber), PAGE_WIDTH - MARGIN_X, tocY, { align: 'right' });

      this.doc.setDrawColor(244, 244, 245);
      this.doc.setLineWidth(0.2);
      this.doc.line(MARGIN_X, tocY + 2.5, PAGE_WIDTH - MARGIN_X, tocY + 2.5);
      tocY += 8.5;
    }
  }

  public finalizeHeadersAndFooters(edition: ConstitutionEdition, skipFirstPage: boolean) {
    const totalPages = this.doc.getNumberOfPages();
    const startPage = skipFirstPage ? 2 : 1;

    for (let p = startPage; p <= totalPages; p++) {
      this.doc.setPage(p);
      const headerLabel = this.pageHeaderTitles.get(p) ?? edition.metadata.documentLabel;

      // Top running header
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(8);
      this.doc.setTextColor(140, 140, 148);
      this.doc.text(
        sanitizeForPdfFont(`Code of Sam · v${edition.metadata.version}`),
        MARGIN_X,
        14
      );
      this.doc.text(
        headerLabel.length > 52 ? headerLabel.slice(0, 50) + '...' : headerLabel,
        PAGE_WIDTH - MARGIN_X,
        14,
        { align: 'right' }
      );
      this.doc.setDrawColor(235, 235, 238);
      this.doc.setLineWidth(0.2);
      this.doc.line(MARGIN_X, 16.5, PAGE_WIDTH - MARGIN_X, 16.5);

      // Bottom running footer
      this.doc.setDrawColor(235, 235, 238);
      this.doc.line(MARGIN_X, PAGE_HEIGHT - 16, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 16);
      this.doc.text(sanitizeForPdfFont(edition.metadata.author), MARGIN_X, PAGE_HEIGHT - 11);
      this.doc.text(`Page ${p} of ${totalPages}`, PAGE_WIDTH - MARGIN_X, PAGE_HEIGHT - 11, {
        align: 'right',
      });
    }
  }

  public save(filename: string) {
    this.doc.save(filename);
  }
}

export function exportSectionPdf(section: ConstitutionSection, edition: ConstitutionEdition) {
  const builder = new ConstitutionPdfBuilder();
  builder.renderSection(section, edition, false);
  builder.finalizeHeadersAndFooters(edition, false);
  builder.save(`code-of-sam-${section.slug}-v${edition.metadata.version}.pdf`);
}

export function exportFullConstitutionPdf(edition: ConstitutionEdition) {
  const builder = new ConstitutionPdfBuilder();
  builder.renderCoverPage(edition);

  const tocPagesNeeded = Math.max(1, Math.ceil(edition.sections.length / 26));
  const tocPageNumbers = builder.reserveTocPages(tocPagesNeeded);
  const tocEntries: TocEntry[] = [];

  for (const section of edition.sections) {
    const startPage = builder.renderSection(section, edition, true);
    tocEntries.push({
      title: section.title,
      meta: section.articleRange ? `Art. ${section.articleRange}` : '',
      pageNumber: startPage,
    });
  }

  builder.fillTocPages(tocPageNumbers, tocEntries);
  builder.finalizeHeadersAndFooters(edition, true);
  builder.save(`code-of-sam-v${edition.metadata.version}.pdf`);
}
