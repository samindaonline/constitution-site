import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LanguageCode } from '@/src/types/constitution';

export type ThemeMode = 'light' | 'dark';
export type ReaderFontSize = 'sm' | 'md' | 'lg';
export type ExportScope = 'section' | 'full';

export interface ShareTarget {
  sectionSlug: string;
  headingId?: string;
  title: string;
  sectionTitle: string;
  excerpt: string;
}

interface UiState {
  theme: ThemeMode;
  language: LanguageCode;
  searchOpen: boolean;
  mobileSidebarOpen: boolean;
  expandedSectionSlugs: string[];
  copiedAnchorId: string | null;
  readerFontSize: ReaderFontSize;
  focusMode: boolean;
  sidebarFilter: string;
  exportModalOpen: boolean;
  printScope: ExportScope;
  shareTarget: ShareTarget | null;
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem('constitution-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem('constitution-lang');
    if (saved === 'en' || saved === 'si') return saved;
    return 'en';
  } catch {
    return 'en';
  }
}

function getInitialFontSize(): ReaderFontSize {
  if (typeof window === 'undefined') return 'md';
  try {
    const saved = window.localStorage.getItem('constitution-font-size');
    if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved;
    return 'md';
  } catch {
    return 'md';
  }
}

const initialState: UiState = {
  theme: getInitialTheme(),
  language: getInitialLanguage(),
  searchOpen: false,
  mobileSidebarOpen: false,
  expandedSectionSlugs: ['chapter-i'],
  copiedAnchorId: null,
  readerFontSize: getInitialFontSize(),
  focusMode: false,
  sidebarFilter: '',
  exportModalOpen: false,
  printScope: 'section',
  shareTarget: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    setLanguage(state, action: PayloadAction<LanguageCode>) {
      state.language = action.payload;
    },
    openSearch(state) {
      state.searchOpen = true;
    },
    closeSearch(state) {
      state.searchOpen = false;
    },
    toggleSearch(state) {
      state.searchOpen = !state.searchOpen;
    },
    setMobileSidebarOpen(state, action: PayloadAction<boolean>) {
      state.mobileSidebarOpen = action.payload;
    },
    toggleSectionExpanded(state, action: PayloadAction<string>) {
      const slug = action.payload;
      if (state.expandedSectionSlugs.includes(slug)) {
        state.expandedSectionSlugs = state.expandedSectionSlugs.filter((s) => s !== slug);
      } else {
        state.expandedSectionSlugs.push(slug);
      }
    },
    ensureSectionExpanded(state, action: PayloadAction<string>) {
      if (!state.expandedSectionSlugs.includes(action.payload)) {
        state.expandedSectionSlugs.push(action.payload);
      }
    },
    setExpandedSectionSlugs(state, action: PayloadAction<string[]>) {
      state.expandedSectionSlugs = action.payload;
    },
    setCopiedAnchorId(state, action: PayloadAction<string | null>) {
      state.copiedAnchorId = action.payload;
    },
    setReaderFontSize(state, action: PayloadAction<ReaderFontSize>) {
      state.readerFontSize = action.payload;
    },
    toggleFocusMode(state) {
      state.focusMode = !state.focusMode;
    },
    setFocusMode(state, action: PayloadAction<boolean>) {
      state.focusMode = action.payload;
    },
    setSidebarFilter(state, action: PayloadAction<string>) {
      state.sidebarFilter = action.payload;
    },
    openExportModal(state, action: PayloadAction<ExportScope | undefined>) {
      state.exportModalOpen = true;
      if (action.payload) {
        state.printScope = action.payload;
      }
    },
    closeExportModal(state) {
      state.exportModalOpen = false;
    },
    setPrintScope(state, action: PayloadAction<ExportScope>) {
      state.printScope = action.payload;
    },
    openShareModal(state, action: PayloadAction<ShareTarget>) {
      state.shareTarget = action.payload;
    },
    closeShareModal(state) {
      state.shareTarget = null;
    },
  },
});

export const {
  toggleTheme,
  setTheme,
  setLanguage,
  openSearch,
  closeSearch,
  toggleSearch,
  setMobileSidebarOpen,
  toggleSectionExpanded,
  ensureSectionExpanded,
  setExpandedSectionSlugs,
  setCopiedAnchorId,
  setReaderFontSize,
  toggleFocusMode,
  setFocusMode,
  setSidebarFilter,
  openExportModal,
  closeExportModal,
  setPrintScope,
  openShareModal,
  closeShareModal,
} = uiSlice.actions;

export default uiSlice.reducer;
