import type {
  ConstitutionEdition,
  ConstitutionSection,
  SearchResultItem,
  SectionCategory,
} from '@/src/types/constitution';

function extractSnippet(text: string, query: string, radius = 95): string {
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase().trim();
  const index = lowerText.indexOf(lowerQuery);

  if (index === -1) {
    return text.slice(0, radius * 2).trim() + (text.length > radius * 2 ? '…' : '');
  }

  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + lowerQuery.length + radius);
  let snippet = text.slice(start, end).trim();

  if (start > 0) snippet = '…' + snippet;
  if (end < text.length) snippet = snippet + '…';
  return snippet;
}

function splitSectionIntoArticleBlocks(section: ConstitutionSection): Array<{
  headingId?: string;
  headingText?: string;
  text: string;
}> {
  if (section.headings.length === 0) {
    return [{ text: section.plainText }];
  }

  const lines = section.markdown.split('\n');
  const blocks: Array<{ headingId?: string; headingText?: string; lines: string[] }> = [];
  let current: { headingId?: string; headingText?: string; lines: string[] } = { lines: [] };
  let headingIdx = 0;

  for (const line of lines) {
    const hMatch = line.match(/^(#{2,3})\s+(.+)$/);
    if (hMatch) {
      if (current.lines.length > 0 || current.headingText) {
        blocks.push(current);
      }
      const matchedHeading = section.headings[headingIdx];
      headingIdx++;
      current = {
        headingId: matchedHeading?.id,
        headingText: matchedHeading?.text ?? hMatch[2].trim(),
        lines: [],
      };
    } else {
      current.lines.push(line);
    }
  }

  if (current.lines.length > 0 || current.headingText) {
    blocks.push(current);
  }

  return blocks.map((b) => ({
    headingId: b.headingId,
    headingText: b.headingText,
    text: b.lines
      .join(' ')
      .replace(/[*_`>#]/g, '')
      .replace(/\s+/g, ' ')
      .trim(),
  }));
}

export function searchConstitution(
  edition: ConstitutionEdition,
  rawQuery: string,
  categoryFilter: 'all' | SectionCategory = 'all',
  limit = 40
): SearchResultItem[] {
  const query = rawQuery.trim();
  if (!query) return [];

  const lowerQuery = query.toLowerCase();
  const terms = lowerQuery.split(/\s+/).filter(Boolean);
  const results: SearchResultItem[] = [];

  for (const section of edition.sections) {
    if (categoryFilter !== 'all' && section.category !== categoryFilter) {
      continue;
    }

    // 1. Match on section title
    const lowerTitle = section.title.toLowerCase();
    if (lowerTitle.includes(lowerQuery) || terms.every((t) => lowerTitle.includes(t))) {
      results.push({
        id: `${section.slug}-title`,
        sectionSlug: section.slug,
        sectionTitle: section.title,
        sectionShortTitle: section.shortTitle,
        category: section.category,
        snippet: section.plainText.slice(0, 170) + (section.plainText.length > 170 ? '…' : ''),
        score: lowerTitle.includes(lowerQuery) ? 100 : 75,
        matchType: 'title',
      });
    }

    // 2. Match inside individual article/heading blocks
    const blocks = splitSectionIntoArticleBlocks(section);
    for (const block of blocks) {
      const headingLower = (block.headingText ?? '').toLowerCase();
      const bodyLower = block.text.toLowerCase();
      const combinedLower = `${headingLower} ${bodyLower}`;

      const exactHeading = block.headingText && headingLower.includes(lowerQuery);
      const exactBody = bodyLower.includes(lowerQuery);
      const allTermsPresent = terms.length > 1 && terms.every((t) => combinedLower.includes(t));

      if (exactHeading || exactBody || allTermsPresent) {
        let score = 0;
        if (exactHeading) score += 90;
        if (exactBody) score += 55;
        if (allTermsPresent) score += 30;

        // Boost exact article number match (e.g. "Article 4" or "42")
        if (block.headingText && /^\d+$/.test(lowerQuery)) {
          const numMatch = block.headingText.match(/\b(\d+)\b/);
          if (numMatch && numMatch[1] === lowerQuery) {
            score += 40;
          }
        }

        const primaryTerm = exactBody ? query : terms.find((t) => bodyLower.includes(t)) ?? query;
        results.push({
          id: `${section.slug}-${block.headingId ?? 'intro'}-${results.length}`,
          sectionSlug: section.slug,
          sectionTitle: section.title,
          sectionShortTitle: section.shortTitle,
          category: section.category,
          headingId: block.headingId,
          headingText: block.headingText,
          snippet: block.text ? extractSnippet(block.text, primaryTerm) : section.title,
          score,
          matchType: exactHeading ? 'heading' : 'content',
        });
      }
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
