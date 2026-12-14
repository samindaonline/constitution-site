import { Moon, Search, Sun } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/src/store';
import { openSearch, toggleTheme } from '@/src/store/uiSlice';

export function Header() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);
  const language = useAppSelector((state) => state.ui.language);

  const labels =
    language === 'si'
      ? {
          brand: 'පුද්ගලික ව්‍යවස්ථාව',
          home: 'මුල් පිටුව',
          constitution: 'ව්‍යවස්ථාව',
          about: 'පිළිබඳව',
          search: 'සොයන්න',
        }
      : {
          brand: 'Personal Constitution',
          home: 'Home',
          constitution: 'Constitution',
          about: 'About',
          search: 'Search',
        };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors duration-150 border-b ${
      isActive
        ? 'text-[#1C1917] dark:text-[#F2EFE9] border-[#1E3A8A] dark:border-[#60A5FA]'
        : 'text-[#57534E] dark:text-[#A8A29E] border-transparent hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:border-[#D6CEBE] dark:hover:border-[#3A3530]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FBF9F5]/95 dark:bg-[#121110]/95 backdrop-blur-sm border-b border-[#E7E2D8] dark:border-[#292522] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <NavLink
          to="/"
          className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-[#1C1917] dark:text-[#F2EFE9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] dark:focus-visible:ring-[#60A5FA] rounded-sm"
        >
          {labels.brand}
        </NavLink>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary Navigation" className="flex items-center gap-4 sm:gap-7">
          <NavLink to="/" end className={navLinkClass}>
            {labels.home}
          </NavLink>
          <NavLink to="/constitution" className={navLinkClass}>
            {labels.constitution}
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            {labels.about}
          </NavLink>
        </nav>

        {/* Zone 3: Search trigger & Theme toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => dispatch(openSearch())}
            aria-label={`${labels.search} (Ctrl+K)`}
            className="h-10 px-3 sm:px-3.5 inline-flex items-center gap-2 text-sm font-medium text-[#1C1917] dark:text-[#F2EFE9] bg-[#F3EFE8] dark:bg-[#1C1A18] hover:bg-[#EAE4D9] dark:hover:bg-[#262320] border border-[#E7E2D8] dark:border-[#292522] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] dark:focus-visible:ring-[#60A5FA] cursor-pointer"
          >
            <Search className="w-4 h-4 text-[#57534E] dark:text-[#A8A29E]" aria-hidden="true" />
            <span className="hidden sm:inline">{labels.search}</span>
            <kbd className="hidden md:inline-block text-[11px] font-sans text-[#57534E] dark:text-[#A8A29E] pl-1">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 inline-flex items-center justify-center text-[#57534E] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#F2EFE9] hover:bg-[#F3EFE8] dark:hover:bg-[#1C1A18] border border-transparent hover:border-[#E7E2D8] dark:hover:border-[#292522] rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] dark:focus-visible:ring-[#60A5FA] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
