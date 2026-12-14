import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SectionCategory } from '@/src/types/constitution';

interface ConstitutionState {
  activeSectionSlug: string;
  activeHeadingId: string | null;
  readingProgress: number;
  searchQuery: string;
  searchCategory: 'all' | SectionCategory;
  highlightTerm: string;
}

const initialState: ConstitutionState = {
  activeSectionSlug: 'preamble',
  activeHeadingId: null,
  readingProgress: 0,
  searchQuery: '',
  searchCategory: 'all',
  highlightTerm: '',
};

const constitutionSlice = createSlice({
  name: 'constitution',
  initialState,
  reducers: {
    setActiveSectionSlug(state, action: PayloadAction<string>) {
      state.activeSectionSlug = action.payload;
    },
    setActiveHeadingId(state, action: PayloadAction<string | null>) {
      state.activeHeadingId = action.payload;
    },
    setReadingProgress(state, action: PayloadAction<number>) {
      state.readingProgress = Math.max(0, Math.min(100, action.payload));
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setSearchCategory(state, action: PayloadAction<'all' | SectionCategory>) {
      state.searchCategory = action.payload;
    },
    setHighlightTerm(state, action: PayloadAction<string>) {
      state.highlightTerm = action.payload;
    },
  },
});

export const {
  setActiveSectionSlug,
  setActiveHeadingId,
  setReadingProgress,
  setSearchQuery,
  setSearchCategory,
  setHighlightTerm,
} = constitutionSlice.actions;

export default constitutionSlice.reducer;
