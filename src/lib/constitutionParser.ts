import type {
  ConstitutionEdition,
  ConstitutionMetadata,
  ConstitutionSection,
  CoreValueItem,
  HeadingNode,
  LanguageCode,
  SectionCategory,
} from '@/src/types/constitution';

// Automatically discover all Markdown files in src/content/ at build time
const markdownModules = import.meta.glob('/src/content/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const SINHALA_CHAR_REGEX = /[\u0D80-\u0DFF]/;

const ROMAN_ORDER: Record<string, number> = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
  X: 10,
  XI: 11,
  XII: 12,
  XIII: 13,
  XIV: 14,
  XV: 15,
  XVI: 16,
  XVII: 17,
  XVIII: 18,
  XIX: 19,
  XX: 20,
};

export function slugifyText(input: string): string {
  const normalized = input
    .toLowerCase()
    .trim()
    .replace(/[—–]+/g, '-')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return normalized || 'section';
}

export function createHeadingId(headingText: string, seenIds: Map<string, number>): string {
  const articleMatch = headingText.match(/^(?:Article|වගන්තිය)\s+(\d+)/i);
  let baseId: string;

  if (articleMatch) {
    baseId = `article-${articleMatch[1]}`;
  } else {
    const defconMatch = headingText.match(/^DEFCON\s+(\d+)/i);
    if (defconMatch) {
      baseId = `defcon-${defconMatch[1]}`;
    } else {
      baseId = slugifyText(headingText);
    }
  }

  const count = seenIds.get(baseId) ?? 0;
  seenIds.set(baseId, count + 1);
  return count === 0 ? baseId : `${baseId}-${count + 1}`;
}

function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/^-{3,}$/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

function detectLanguage(filePath: string, content: string): LanguageCode {
  if (filePath.includes('/si/')) return 'si';
  if (filePath.includes('/en/')) return 'en';
  return SINHALA_CHAR_REGEX.test(content.slice(0, 600)) ? 'si' : 'en';
}

function extractMetadataBlock(rawContent: string, language: LanguageCode): {
  metadata: ConstitutionMetadata;
  bodyStartIndex: number;
} {
  const lines = rawContent.replace(/\r\n/g, '\n').split('\n');
  let title = language === 'si' ? 'පුද්ගලික ආණ්ඩුක්‍රම ව්‍යවස්ථාව' : 'Personal Constitution';
  let documentLabel = language === 'si' ? 'පුද්ගලික ආණ්ඩුක්‍රම ව්‍යවස්ථාව' : 'Personal Constitution';
  let version = '1.0.0';
  let status = language === 'si' ? 'මූලික' : 'Foundational';
  let effectiveDate = '';
  let subject = language === 'si' ? 'පුද්ගලයා' : 'The Individual';
  let author = 'Mahamarakkalage Saminda Lakshan Perera';

  let firstContentLine = 0;
  let foundDocumentTitle = false;

  for (let i = 0; i < Math.min(lines.length, 25); i++) {
    const line = lines[i].trim();
    if (!foundDocumentTitle && line.startsWith('# ')) {
      const candidate = line.slice(2).trim();
      if (/Constitution|ආණ්ඩුක්‍රම ව්‍යවස්ථාව/i.test(candidate)) {
        title = candidate;
        foundDocumentTitle = true;
        const authorMatch = candidate.match(/Personal Constitution of\s+(.+)$/i);
        if (authorMatch) {
          author = authorMatch[1].trim();
        } else if (language === 'si') {
          const siTitleSuffix = /\s*ගේ\s+පුද්ගලික\s+ආණ්ඩුක්‍රම\s+ව්‍යවස්ථාව\s*$/;
          const stripped = candidate.replace(siTitleSuffix, '').trim();
          if (stripped && stripped !== candidate) {
            author = stripped;
          } else {
            const lastGe = candidate.lastIndexOf('ගේ');
            if (lastGe > 0) author = candidate.slice(0, lastGe).trim();
          }
        }
        firstContentLine = i + 1;
        continue;
      }
    }

    const metaMatch = line.match(/^\*\*(.+?):\*\*\s*(.+)$/);
    if (metaMatch) {
      const key = metaMatch[1].trim().toLowerCase();
      const val = metaMatch[2].trim();
      if (key === 'document' || key === 'ලේඛනය') documentLabel = val;
      else if (key === 'version' || key === 'අනුවාදය' || key === 'සංස්කරණය') version = val;
      else if (key === 'status' || key === 'තත්ත්වය') status = val;
      else if (key === 'effective date' || key === 'බලාත්මක දිනය') effectiveDate = val;
      else if (key === 'subject' || key === 'විෂය') subject = val;
      firstContentLine = i + 1;
      continue;
    }

    if (foundDocumentTitle && line === '---') {
      firstContentLine = i + 1;
      break;
    }
  }

  const bodyStartIndex = foundDocumentTitle ? firstContentLine : 0;
  return {
    metadata: {
      title,
      documentLabel,
      version,
      status,
      effectiveDate,
      subject,
      author,
    },
    bodyStartIndex,
  };
}

function classifyTopHeading(
  headingText: string,
  fallbackOrder: number
): {
  category: SectionCategory;
  slug: string;
  order: number;
  shortTitle: string;
  romanNumeral?: string;
} {
  // Preamble
  if (/^(Preamble|ප්‍රස්තාවනාව)$/i.test(headingText)) {
    return {
      category: 'preamble',
      slug: 'preamble',
      order: 0,
      shortTitle: headingText,
    };
  }

  // Chapter
  const chapterMatch = headingText.match(/^(Chapter|පරිච්ඡේදය)\s+([IVXLC]+)\s*(?:[—–-]\s*(.+))?$/i);
  if (chapterMatch) {
    const roman = chapterMatch[2].toUpperCase();
    const numeric = ROMAN_ORDER[roman] ?? fallbackOrder;
    const subtitle = chapterMatch[3]?.trim();
    return {
      category: 'chapter',
      slug: `chapter-${roman.toLowerCase()}`,
      order: 10 + numeric,
      romanNumeral: roman,
      shortTitle: subtitle ? `${chapterMatch[1]} ${roman} — ${subtitle}` : headingText,
    };
  }

  // Schedule
  const scheduleMatch = headingText.match(/^(Schedule|උපලේඛනය)\s+([IVXLC]+)\s*(?:[—–-]\s*(.+))?$/i);
  if (scheduleMatch) {
    const roman = scheduleMatch[2].toUpperCase();
    const numeric = ROMAN_ORDER[roman] ?? fallbackOrder;
    const subtitle = scheduleMatch[3]?.trim();
    return {
      category: 'schedule',
      slug: `schedule-${roman.toLowerCase()}`,
      order: 100 + numeric,
      romanNumeral: roman,
      shortTitle: subtitle ? `${scheduleMatch[1]} ${roman} — ${subtitle}` : headingText,
    };
  }

  // Glossary
  if (/^(Glossary of Terms|Glossary|පදමාලාව)$/i.test(headingText)) {
    return {
      category: 'glossary',
      slug: 'glossary',
      order: 200,
      shortTitle: headingText,
    };
  }

  return {
    category: 'document',
    slug: slugifyText(headingText),
    order: 300 + fallbackOrder,
    shortTitle: headingText,
  };
}

function splitMarkdownIntoSections(
  rawBodyLines: string[],
  sourceFile: string,
  language: LanguageCode,
  fileIndex: number
): ConstitutionSection[] {
  const chunks: { title: string; lines: string[] }[] = [];
  let current: { title: string; lines: string[] } | null = null;

  for (let i = 0; i < rawBodyLines.length; i++) {
    const line = rawBodyLines[i];
    const h1Match = line.match(/^#\s+(.+)$/);
    if (h1Match) {
      if (current) {
        // Trim trailing horizontal rules used as section separators
        while (current.lines.length > 0 && /^(-{3,}|\s*)$/.test(current.lines[current.lines.length - 1])) {
          current.lines.pop();
        }
        chunks.push(current);
      }
      current = {
        title: h1Match[1].trim(),
        lines: [],
      };
    } else if (current) {
      current.lines.push(line);
    }
  }

  if (current) {
    while (current.lines.length > 0 && /^(-{3,}|\s*)$/.test(current.lines[current.lines.length - 1])) {
      current.lines.pop();
    }
    chunks.push(current);
  }

  // Fallback if a custom Markdown file has no H1 heading
  if (chunks.length === 0) {
    const fileTitle = sourceFile.split('/').pop()?.replace(/\.md$/i, '') ?? 'Document';
    chunks.push({
      title: fileTitle,
      lines: rawBodyLines,
    });
  }

  const usedSlugs = new Set<string>();

  return chunks.map((chunk, idx) => {
    const classification = classifyTopHeading(chunk.title, fileIndex * 100 + idx);
    let uniqueSlug = classification.slug;
    if (usedSlugs.has(uniqueSlug)) {
      uniqueSlug = `${uniqueSlug}-${idx + 1}`;
    }
    usedSlugs.add(uniqueSlug);

    const bodyMarkdown = chunk.lines.join('\n').trim();
    const seenHeadingIds = new Map<string, number>();
    const headings: HeadingNode[] = [];
    const articleNumbers: number[] = [];

    for (const line of chunk.lines) {
      const hMatch = line.match(/^(#{2,3})\s+(.+)$/);
      if (hMatch) {
        const level = hMatch[1].length as 2 | 3;
        const text = hMatch[2].trim();
        const id = createHeadingId(text, seenHeadingIds);
        const articleMatch = text.match(/^(?:Article|වගන්තිය)\s+(\d+)/i);
        const articleNumber = articleMatch ? parseInt(articleMatch[1], 10) : undefined;
        if (articleNumber !== undefined) {
          articleNumbers.push(articleNumber);
        }
        const shortLabel = text.includes('—')
          ? text.split('—')[0].trim() + ' · ' + text.split('—').slice(1).join('—').trim()
          : text;

        headings.push({
          id,
          level,
          text,
          shortLabel,
          articleNumber,
        });
      }
    }

    const plainText = stripMarkdownToPlainText(bodyMarkdown);
    const wordCount = countWords(plainText);
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

    let articleRange: string | undefined;
    if (articleNumbers.length > 0) {
      const first = articleNumbers[0];
      const last = articleNumbers[articleNumbers.length - 1];
      articleRange = first === last ? `${first}` : `${first}–${last}`;
    }

    return {
      id: `${language}-${uniqueSlug}`,
      slug: uniqueSlug,
      sourceFile,
      language,
      category: classification.category,
      order: classification.order,
      title: chunk.title,
      shortTitle: classification.shortTitle,
      romanNumeral: classification.romanNumeral,
      markdown: bodyMarkdown,
      plainText,
      headings,
      articleCount: articleNumbers.length,
      articleRange,
      wordCount,
      readingTimeMinutes,
    };
  });
}

function extractCoreValues(sections: ConstitutionSection[]): CoreValueItem[] {
  const chapter2 = sections.find((s) => s.slug === 'chapter-ii');
  if (!chapter2) return [];

  // Extract Article 9 list & Articles 10-13 first clauses dynamically from Markdown
  const articleHeadings = chapter2.headings.filter(
    (h) => h.articleNumber !== undefined && h.articleNumber >= 10 && h.articleNumber <= 13
  );

  return articleHeadings.map((h, index) => {
    const titlePart = h.text.includes('—') ? h.text.split('—').slice(1).join('—').trim() : h.text;
    const escapedHeading = h.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`##\\s+${escapedHeading}\\s*\\n+([\\s\\S]*?)(?=\\n##\\s|$)`);
    const match = chapter2.markdown.match(regex);
    let summary = '';
    if (match) {
      const firstClause = match[1]
        .split('\n')
        .find((l) => /^\d+\.\s+/.test(l.trim()));
      if (firstClause) {
        summary = firstClause.trim().replace(/^\d+\.\s+/, '');
      }
    }

    return {
      rank: index + 1,
      title: titlePart,
      summary,
      sectionSlug: chapter2.slug,
      headingId: h.id,
    };
  });
}

function extractPreambleExcerpt(sections: ConstitutionSection[]): string[] {
  const preamble = sections.find((s) => s.slug === 'preamble');
  if (!preamble) return [];
  return preamble.markdown
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && !p.startsWith('#'));
}

function extractFoundationalClosing(sections: ConstitutionSection[]): {
  foundationalDeclaration: string;
  foundationalSummary: string[];
} {
  const chapter13 = sections.find((s) => s.slug === 'chapter-xiii');
  if (!chapter13) {
    return { foundationalDeclaration: '', foundationalSummary: [] };
  }

  // Extract Article 109 numbered items
  const summaryMatch = chapter13.markdown.match(/##\s+(?:Article\s+109|වගන්තිය\s+109)[^\n]*\n+([\s\S]*?)(?=\n##\s|$)/i);
  const foundationalSummary = summaryMatch
    ? summaryMatch[1]
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => /^\d+\.\s+/.test(l))
        .map((l) => l.replace(/^\d+\.\s+/, '').trim())
    : [];

  // Extract blockquote declaration in Article 110
  const quoteLines = chapter13.markdown
    .split('\n')
    .filter((l) => l.trim().startsWith('>'))
    .map((l) => l.replace(/^>\s?/, '').trim())
    .filter(Boolean);

  return {
    foundationalDeclaration: quoteLines.join(' '),
    foundationalSummary,
  };
}

function buildEdition(
  language: LanguageCode,
  files: Array<{ path: string; raw: string }>
): ConstitutionEdition {
  const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path));
  let primaryMetadata: ConstitutionMetadata | null = null;
  const allSections: ConstitutionSection[] = [];

  sortedFiles.forEach((file, fileIndex) => {
    const { metadata, bodyStartIndex } = extractMetadataBlock(file.raw, language);
    if (!primaryMetadata) {
      primaryMetadata = metadata;
    }
    const lines = file.raw.replace(/\r\n/g, '\n').split('\n').slice(bodyStartIndex);
    const parsedSections = splitMarkdownIntoSections(lines, file.path, language, fileIndex);
    allSections.push(...parsedSections);
  });

  // Deduplicate slugs across multiple files if needed and sort by constitutional order
  const sortedSections = allSections.sort((a, b) => a.order - b.order);
  const seenSlugs = new Set<string>();
  for (const section of sortedSections) {
    if (seenSlugs.has(section.slug)) {
      section.slug = `${section.slug}-${section.order}`;
      section.id = `${language}-${section.slug}`;
    }
    seenSlugs.add(section.slug);
  }

  const totalChapters = sortedSections.filter((s) => s.category === 'chapter').length;
  const totalSchedules = sortedSections.filter((s) => s.category === 'schedule').length;
  const totalArticles = sortedSections.reduce((sum, s) => sum + s.articleCount, 0);
  const totalWords = sortedSections.reduce((sum, s) => sum + s.wordCount, 0);

  const fallbackMetadata: ConstitutionMetadata = {
    title: language === 'si' ? 'පුද්ගලික ආණ්ඩුක්‍රම ව්‍යවස්ථාව' : 'Personal Constitution',
    documentLabel: language === 'si' ? 'පුද්ගලික ආණ්ඩුක්‍රම ව්‍යවස්ථාව' : 'Personal Constitution',
    version: '2.0.0',
    status: language === 'si' ? 'මූලික' : 'Foundational',
    effectiveDate: '',
    subject: language === 'si' ? 'පුද්ගලයා' : 'The Individual',
    author: 'Mahamarakkalage Saminda Lakshan Perera',
  };

  const { foundationalDeclaration, foundationalSummary } = extractFoundationalClosing(sortedSections);

  return {
    language,
    languageLabel: language === 'si' ? 'සිංහල' : 'English',
    metadata: primaryMetadata ?? fallbackMetadata,
    sections: sortedSections,
    stats: {
      totalChapters,
      totalArticles,
      totalSchedules,
      totalSections: sortedSections.length,
      totalWords,
    },
    preambleExcerpt: extractPreambleExcerpt(sortedSections),
    coreValues: extractCoreValues(sortedSections),
    foundationalDeclaration,
    foundationalSummary,
  };
}

let cachedEditions: Record<LanguageCode, ConstitutionEdition> | null = null;

export function getConstitutionEditions(): Record<LanguageCode, ConstitutionEdition> {
  if (cachedEditions) return cachedEditions;

  const grouped: Record<LanguageCode, Array<{ path: string; raw: string }>> = {
    en: [],
    si: [],
  };

  for (const [path, raw] of Object.entries(markdownModules)) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const lang = detectLanguage(path, raw);
    grouped[lang].push({ path, raw });
  }

  const enEdition = buildEdition('en', grouped.en);
  const siEdition = buildEdition('si', grouped.si.length > 0 ? grouped.si : grouped.en);

  cachedEditions = {
    en: enEdition,
    si: siEdition,
  };

  return cachedEditions;
}

export function getEdition(language: LanguageCode): ConstitutionEdition {
  const editions = getConstitutionEditions();
  return editions[language] ?? editions.en;
}

export function getAvailableLanguages(): LanguageCode[] {
  const grouped: Set<LanguageCode> = new Set();
  for (const [path, raw] of Object.entries(markdownModules)) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    grouped.add(detectLanguage(path, raw));
  }
  return Array.from(grouped);
}

export function resolveCrossReference(
  href: string,
  currentSectionSlug: string,
  edition: ConstitutionEdition
): { sectionSlug: string; headingId?: string } | null {
  if (!href) return null;

  // Hash-only anchor within current section or across sections
  if (href.startsWith('#')) {
    const targetId = href.slice(1);
    const currentSection = edition.sections.find((s) => s.slug === currentSectionSlug);
    if (currentSection?.headings.some((h) => h.id === targetId)) {
      return { sectionSlug: currentSectionSlug, headingId: targetId };
    }
    for (const section of edition.sections) {
      if (section.slug === targetId) {
        return { sectionSlug: section.slug };
      }
      if (section.headings.some((h) => h.id === targetId)) {
        return { sectionSlug: section.slug, headingId: targetId };
      }
    }
    return { sectionSlug: currentSectionSlug, headingId: targetId };
  }

  // Relative markdown file link e.g. ./chapter-ii.md#article-9
  if (href.endsWith('.md') || href.includes('.md#')) {
    const [filePart, hashPart] = href.split('#');
    const cleanName = filePart.replace(/^\.\//, '').replace(/\.md$/i, '').toLowerCase();
    const matchedSection = edition.sections.find(
      (s) =>
        s.slug === cleanName ||
        s.sourceFile.toLowerCase().includes(cleanName)
    );
    if (matchedSection) {
      return { sectionSlug: matchedSection.slug, headingId: hashPart };
    }
  }

  return null;
}

export function findReferenceTarget(
  referenceLabel: string,
  edition: ConstitutionEdition
): { sectionSlug: string; headingId?: string } | null {
  const articleMatch = referenceLabel.match(/^(?:Article|වගන්තිය)\s+(\d+)/i);
  if (articleMatch) {
    const targetNum = parseInt(articleMatch[1], 10);
    for (const section of edition.sections) {
      const heading = section.headings.find((h) => h.articleNumber === targetNum);
      if (heading) {
        return { sectionSlug: section.slug, headingId: heading.id };
      }
    }
  }

  const chapterMatch = referenceLabel.match(/^(?:Chapter|පරිච්ඡේදය)\s+([IVXLC]+)/i);
  if (chapterMatch) {
    const targetSlug = `chapter-${chapterMatch[1].toLowerCase()}`;
    const section = edition.sections.find((s) => s.slug === targetSlug);
    if (section) return { sectionSlug: section.slug };
  }

  const scheduleMatch = referenceLabel.match(/^(?:Schedule|උපලේඛනය)\s+([IVXLC]+)/i);
  if (scheduleMatch) {
    const targetSlug = `schedule-${scheduleMatch[1].toLowerCase()}`;
    const section = edition.sections.find((s) => s.slug === targetSlug);
    if (section) return { sectionSlug: section.slug };
  }

  return null;
}
