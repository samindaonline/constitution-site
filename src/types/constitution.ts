export type LanguageCode = 'en' | 'si';

export type SectionCategory = 'preamble' | 'chapter' | 'schedule' | 'glossary' | 'document';

export interface ConstitutionMetadata {
  title: string;
  documentLabel: string;
  version: string;
  status: string;
  effectiveDate: string;
  subject: string;
  author: string;
}

export interface HeadingNode {
  id: string;
  level: 1 | 2 | 3;
  text: string;
  shortLabel: string;
  articleNumber?: number;
}

export interface ConstitutionSection {
  id: string;
  slug: string;
  sourceFile: string;
  language: LanguageCode;
  category: SectionCategory;
  order: number;
  title: string;
  shortTitle: string;
  romanNumeral?: string;
  markdown: string;
  plainText: string;
  headings: HeadingNode[];
  articleCount: number;
  articleRange?: string;
  wordCount: number;
  readingTimeMinutes: number;
}

export interface CoreValueItem {
  rank: number;
  title: string;
  summary: string;
  sectionSlug: string;
  headingId: string;
}

export interface ConstitutionStats {
  totalChapters: number;
  totalArticles: number;
  totalSchedules: number;
  totalSections: number;
  totalWords: number;
}

export interface ConstitutionEdition {
  language: LanguageCode;
  languageLabel: string;
  metadata: ConstitutionMetadata;
  sections: ConstitutionSection[];
  stats: ConstitutionStats;
  preambleExcerpt: string[];
  coreValues: CoreValueItem[];
  foundationalDeclaration: string;
  foundationalSummary: string[];
}

export interface SearchResultItem {
  id: string;
  sectionSlug: string;
  sectionTitle: string;
  sectionShortTitle: string;
  category: SectionCategory;
  headingId?: string;
  headingText?: string;
  snippet: string;
  score: number;
  matchType: 'title' | 'heading' | 'content';
}
