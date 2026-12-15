import { ArrowRight, BookOpen, Compass, GitBranch, Layers, Shield, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ConstitutionEdition, ConstitutionSection } from '@/src/types/constitution';

interface PillarGroup {
  id: string;
  label: string;
  description: string;
  icon: typeof Compass;
  coreValueIndices: number[]; // indices in edition.coreValues (0..3) highlighted by this pillar
  sections: ConstitutionSection[];
}

interface ConstitutionStructureMapProps {
  edition: ConstitutionEdition;
}

function buildPillarGroups(edition: ConstitutionEdition): PillarGroup[] {
  const isSi = edition.language === 'si';

  const getRomanOrder = (section: ConstitutionSection): number | null => {
    if (section.category !== 'chapter' || !section.romanNumeral) return null;
    const map: Record<string, number> = {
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
    };
    return map[section.romanNumeral] ?? null;
  };

  const foundations: ConstitutionSection[] = [];
  const mastery: ConstitutionSection[] = [];
  const society: ConstitutionSection[] = [];
  const governance: ConstitutionSection[] = [];
  const annexes: ConstitutionSection[] = [];

  for (const sec of edition.sections) {
    const chNum = getRomanOrder(sec);
    if (sec.category === 'preamble' || (chNum !== null && chNum >= 1 && chNum <= 3)) {
      foundations.push(sec);
    } else if (chNum !== null && chNum >= 4 && chNum <= 5) {
      mastery.push(sec);
    } else if (chNum !== null && chNum >= 6 && chNum <= 9) {
      society.push(sec);
    } else if (chNum !== null && chNum >= 10) {
      governance.push(sec);
    } else {
      annexes.push(sec);
    }
  }

  const rawGroups: PillarGroup[] = [
    {
      id: 'foundations',
      label: isSi ? 'පදනම සහ වටිනාකම්' : 'Foundations & Values',
      description: isSi
        ? 'පරමාධිපත්‍යය, මූලික වටිනාකම් හතර, තර්කනය සහ දාර්ශනික විනය.'
        : 'Sovereignty, hierarchy of norms, the four core values, and rational inquiry.',
      icon: Compass,
      coreValueIndices: [0, 1, 2, 3],
      sections: foundations,
    },
    {
      id: 'mastery',
      label: isSi ? 'වර්ධනය සහ සෞඛ්‍යය' : 'Growth & Sovereignty',
      description: isSi
        ? 'ජීවිත කාලය පුරා ඉගෙනීම, පුද්ගලික පද්ධති, ශාරීරික හා මානසික සෞඛ්‍යය.'
        : 'Lifelong learning, self-discipline, physical vitality, mental care, and safety.',
      icon: Layers,
      coreValueIndices: [0, 2],
      sections: mastery,
    },
    {
      id: 'society',
      label: isSi ? 'සබඳතා, මූල්‍ය සහ සමාජය' : 'Society, Finance & Work',
      description: isSi
        ? 'සමාජ ධූරාවලිය, මූල්‍ය ස්වාධීනත්වය, වෘත්තීය ආචාර ධර්ම සහ පුරවැසි ජීවිතය.'
        : 'Social trust levels, economic sovereignty, career conduct, and civic engagement.',
      icon: Users,
      coreValueIndices: [0, 1, 3],
      sections: society,
    },
    {
      id: 'governance',
      label: isSi ? 'දැනුම, අර්බුද සහ සංශෝධන' : 'Systems, Crisis & Evolution',
      description: isSi
        ? 'පෞද්ගලිකත්වය, දැනුම් පාලනය, හදිසි අවස්ථා සහ ව්‍යවස්ථා සංශෝධන.'
        : 'Digital privacy, knowledge tiers, conflict protocols, continuity, and amendments.',
      icon: Shield,
      coreValueIndices: [2, 3],
      sections: governance,
    },
    {
      id: 'annexes',
      label: isSi ? 'උපලේඛන සහ පදමාලාව' : 'Schedules & Glossary',
      description: isSi
        ? 'ලාංඡනය, සංවේදී තොරතුරු, DEFCON මට්ටම්, මිත්‍රත්ව ඇගයීම සහ අර්ථ දැක්වීම්.'
        : 'Personal emblem, sensitive data, DEFCON levels, friendship criteria, and definitions.',
      icon: GitBranch,
      coreValueIndices: [0, 3],
      sections: annexes,
    },
  ];

  return rawGroups.filter((g) => g.sections.length > 0);
}

export function ConstitutionStructureMap({ edition }: ConstitutionStructureMapProps) {
  const pillars = useMemo(() => buildPillarGroups(edition), [edition]);
  const [selectedPillarId, setSelectedPillarId] = useState<string>(pillars[0]?.id ?? 'foundations');
  const [selectedSectionSlug, setSelectedSectionSlug] = useState<string>(
    pillars[0]?.sections.find((s) => s.slug === 'chapter-ii')?.slug ??
      pillars[0]?.sections[0]?.slug ??
      edition.sections[0]?.slug ??
      'preamble'
  );

  const activePillar = pillars.find((p) => p.id === selectedPillarId) ?? pillars[0];
  const activeSection =
    activePillar?.sections.find((s) => s.slug === selectedSectionSlug) ??
    activePillar?.sections[0] ??
    edition.sections[0];

  const handleSelectPillar = (pillar: PillarGroup) => {
    setSelectedPillarId(pillar.id);
    if (!pillar.sections.some((s) => s.slug === selectedSectionSlug)) {
      setSelectedSectionSlug(pillar.sections[0]?.slug ?? edition.sections[0]?.slug ?? 'preamble');
    }
  };

  const isSi = edition.language === 'si';

  const copy = isSi
    ? {
        heading: 'ව්‍යවස්ථා ධූරාවලි සිතියම',
        subtitle:
          'මූලික වටිනාකම්, තේමාත්මක කුළුණු, පරිච්ඡේද සහ වගන්ති අතර සම්බන්ධතාව දෘශ්‍යමානව ගවේෂණය කරන්න.',
        rootLabel: 'සෑම්ගේ සංග්‍රහය',
        pillarsLabel: 'තේමාත්මක කුළුණු',
        chaptersLabel: 'අදාළ පරිච්ඡේද සහ කොටස්',
        inspectorLabel: 'තෝරාගත් කොටසේ වගන්ති',
        coreValuesLabel: 'සම්බන්ධිත මූලික වටිනාකම්',
        openChapter: 'සම්පූර්ණ කොටස කියවන්න',
        articlesWord: 'වගන්ති',
        minRead: 'මිනිත්තු',
        noHeadings: 'මෙම කොටසේ උප වගන්ති නොමැත — කෙලින්ම කියවීමට පිවිසෙන්න.',
      }
    : {
        heading: 'Interactive Architecture of the Code',
        subtitle:
          'Explore how foundational values branch into thematic pillars, chapters, and individual articles.',
        rootLabel: 'Code of Sam',
        pillarsLabel: '1. Governance Pillars',
        chaptersLabel: '2. Connected Sections',
        inspectorLabel: '3. Articles & Principles',
        coreValuesLabel: 'Linked Core Values',
        openChapter: 'Read Full Section',
        articlesWord: 'Articles',
        minRead: 'min read',
        noHeadings: 'Single continuous text — open section to read in full.',
      };

  // Compute SVG vertical coordinates for desktop curved connectors (normalized 0..100 viewBox)
  const activePillarIndex = Math.max(
    0,
    pillars.findIndex((p) => p.id === activePillar?.id)
  );
  const pillarYPercent = (idx: number, total: number) =>
    total <= 1 ? 50 : 12 + (idx / (total - 1)) * 76;

  return (
    <section
      aria-labelledby="structure-map-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 border-b border-zinc-200 dark:border-zinc-800/80"
    >
      <div className="max-w-2xl mb-10 space-y-2">
        <h2
          id="structure-map-heading"
          className="font-editorial text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50"
        >
          {copy.heading}
        </h2>
        <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400">{copy.subtitle}</p>
      </div>

      {/* Interactive Node-Link Explorer */}
      <div className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 lg:p-8 shadow-2xs space-y-6">
        {/* Top Root & Core Values Strip */}
        <div className="pb-6 border-b border-zinc-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 border border-blue-600/25 dark:border-blue-400/25 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 font-medium">
                {copy.rootLabel} · v{edition.metadata.version}
              </p>
              <p className="font-editorial text-lg font-semibold text-zinc-950 dark:text-zinc-50">
                {edition.metadata.documentLabel}
              </p>
            </div>
          </div>

          {/* Linked Core Values Indicators */}
          {edition.coreValues.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {copy.coreValuesLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {edition.coreValues.map((val, idx) => {
                  const isLinked = activePillar?.coreValueIndices.includes(idx);
                  return (
                    <Link
                      key={val.rank}
                      to={`/constitution/${val.sectionSlug}#${val.headingId}`}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-150 inline-flex items-center gap-1.5 ${
                        isLinked
                          ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
                          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <span className="tabular-nums text-[10px] opacity-75">0{val.rank}</span>
                      <span>{val.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Desktop & Tablet Connected Hierarchy Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* Column 1: Governance Pillars */}
          <div className="md:col-span-5 lg:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-1">
              {copy.pillarsLabel}
            </p>
            <div className="space-y-2">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                const isSelected = pillar.id === activePillar?.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => handleSelectPillar(pillar)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'bg-blue-50/80 dark:bg-blue-950/35 border-blue-500 dark:border-blue-500/80 shadow-2xs'
                        : 'bg-zinc-50/70 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isSelected
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-zinc-400 dark:text-zinc-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                          {pillar.label}
                        </span>
                        <span className="text-[11px] text-zinc-400 tabular-nums shrink-0">
                          {pillar.sections.length}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SVG Visual Connector Bridge (Desktop lg+) */}
          <div className="hidden lg:block lg:col-span-1 relative pointer-events-none" aria-hidden="true">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="w-full h-full min-h-[300px]"
            >
              {pillars.map((pillar, idx) => {
                const startY = pillarYPercent(idx, pillars.length);
                const isActive = idx === activePillarIndex;
                return (
                  <path
                    key={pillar.id}
                    d={`M 0 ${startY} C 50 ${startY}, 50 50, 100 50`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={isActive ? 2.2 : 1}
                    className={
                      isActive
                        ? 'text-blue-600 dark:text-blue-400 transition-all duration-200'
                        : 'text-zinc-200 dark:text-zinc-800 transition-all duration-200'
                    }
                  />
                );
              })}
            </svg>
          </div>

          {/* Column 2: Connected Chapters & Sections */}
          <div className="md:col-span-7 lg:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-1">
              {copy.chaptersLabel}
            </p>
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar?.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2"
              >
                {activePillar?.sections.map((sec) => {
                  const isSelected = sec.slug === activeSection?.slug;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSelectedSectionSlug(sec.slug)}
                      className={`w-full text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer flex items-center justify-between gap-2.5 ${
                        isSelected
                          ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100 text-white dark:text-zinc-950 shadow-xs'
                          : 'bg-zinc-50/70 dark:bg-zinc-900/40 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-editorial text-sm font-medium truncate">{sec.title}</p>
                        <p
                          className={`text-[11px] tabular-nums ${
                            isSelected
                              ? 'text-zinc-300 dark:text-zinc-600'
                              : 'text-zinc-500 dark:text-zinc-400'
                          }`}
                        >
                          {sec.articleRange
                            ? `${copy.articlesWord} ${sec.articleRange}`
                            : `${sec.readingTimeMinutes} ${copy.minRead}`}
                        </p>
                      </div>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected
                            ? 'text-blue-400 dark:text-blue-600'
                            : 'text-zinc-400 dark:text-zinc-500'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Column 3: Active Section Article Inspector */}
          <div className="md:col-span-12 lg:col-span-4 flex flex-col bg-zinc-50/80 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-zinc-200 dark:border-zinc-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {copy.inspectorLabel}
              </p>
              {activeSection && (
                <span className="text-xs text-zinc-400 tabular-nums">
                  {activeSection.readingTimeMinutes} {copy.minRead}
                </span>
              )}
            </div>

            {activeSection && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSection.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <h3 className="font-editorial text-lg font-semibold text-zinc-950 dark:text-zinc-50 leading-snug">
                      {activeSection.title}
                    </h3>

                    {activeSection.headings.length === 0 ? (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        {copy.noHeadings}
                      </p>
                    ) : (
                      <ul className="max-h-56 overflow-y-auto pr-1 space-y-1 reader-scroll">
                        {activeSection.headings.map((h) => (
                          <li key={h.id}>
                            <Link
                              to={`/constitution/${activeSection.slug}#${h.id}`}
                              className="group py-1.5 px-2.5 rounded-lg hover:bg-white dark:hover:bg-zinc-800/80 text-xs text-zinc-700 dark:text-zinc-300 hover:text-blue-700 dark:hover:text-blue-400 flex items-center justify-between gap-2 transition-colors"
                            >
                              <span className="truncate">{h.text}</span>
                              <ArrowRight
                                className="w-3 h-3 opacity-0 group-hover:opacity-100 shrink-0 transition-opacity"
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <Link
                    to={`/constitution/${activeSection.slug}`}
                    className="w-full h-10 px-4 inline-flex items-center justify-center gap-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <span>{copy.openChapter}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
