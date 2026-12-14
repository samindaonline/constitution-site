import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { LanguageCode } from '@/src/types/constitution';

export type ThemeMode = 'light' | 'dark';

interface UiState {
  theme: ThemeMode;
  language: LanguageCode;
  searchOpen: boolean;
  mobileSidebarOpen: boolean;
  expandedSectionSlugs: string[];
  copiedAnchorId: string | null;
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

const initialState: UiState = {
  theme: getInitialTheme(),
  language: getInitialLanguage(),
  searchOpen: false,
  mobileSidebarOpen: false,
  expandedSectionSlugs: ['chapter-i'],
  copiedAnchorId: null,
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
    setCopiedAnchorId(state, action: PayloadAction<string | null>) {
      state.copiedAnchorId = action.payload;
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
  setCopiedAnchorId,
} = uiSlice.actions;

export default uiSlice.reducer;
