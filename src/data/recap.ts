import type { Locale } from '../i18n';

/**
 * The headline each finished year opens on. Its slides come from timeline.ts,
 * plus the drawings, notes and extra slides below.
 */
export interface YearRecap {
  year: number;
  headline: string;
}

/** Newest first. */
export const recapData: Record<Locale, YearRecap[]> = {
  en: [
    {
      year: 2026,
      headline: 'Three internships, cyan twice, and HSK Level 6',
    },
    {
      year: 2025,
      headline: 'One graduation and two new universities',
    },
    {
      year: 2024,
      headline: 'Green on AtCoder',
    },
    {
      year: 2023,
      headline: 'Robocon runner-up, ICPC, and two certifications',
    },
  ],
  zh: [
    {
      year: 2026,
      headline: '三段实习、两个青名，以及 HSK 六级',
    },
    {
      year: 2025,
      headline: '一次毕业，两所新大学',
    },
    {
      year: 2024,
      headline: 'AtCoder 绿名',
    },
    {
      year: 2023,
      headline: '机器人大赛亚军、ICPC 和两项资格考试',
    },
  ],
  ja: [
    {
      year: 2026,
      headline: '3社のインターン、2つの水色、HSK 6級',
    },
    {
      year: 2025,
      headline: '卒業、そして2つの大学へ',
    },
    {
      year: 2024,
      headline: 'AtCoderで緑色に',
    },
    {
      year: 2023,
      headline: 'ロボコン準優勝、ICPC出場、2つの資格',
    },
  ],
};

/** What the story says about an entry, where the timeline's own line is too short. By English title. */
export const recapNotes: Record<string, Record<Locale, string>> = {
  'Departmental Outstanding Graduation Thesis Award': {
    en: 'Finding the optimal route in the orienteering problem with dynamic discretization discovery.',
    zh: '用 Dynamic Discretization Discovery 求解定向越野问题（Orienteering Problem）的最优路径。',
    ja: 'Dynamic Discretization Discoveryで、オリエンテーリング問題の最適経路を求める。',
  },
};

/**
 * How an achievement compares, by English title. Only where there is a public
 * figure worth showing.
 *
 * AtCoder: active users at or above the colour, counted on atcoder.jp/ranking
 *   on 2026-12-31. Algorithm: 11,279 cyan+ and 22,431 green+ of 124,965.
 *   Heuristic: 1,586 cyan+ of 6,913.
 * Robocon: 22 teams, titech.ac.jp/english/news/2023/067162
 * ICPC: 50 of the 301 teams in the domestic round went on to Yokohama,
 *   icpc.jp/about/history
 */
const activeUsers: Record<Locale, string> = {
  en: 'of active AtCoder users (Dec 2026)',
  zh: 'AtCoder 活跃用户中（2026 年 12 月）',
  ja: 'AtCoderアクティブユーザー中（2026年12月）',
};
const top = (percent: number): Record<Locale, string> => ({ en: `Top ${percent}%`, zh: `前 ${percent}%`, ja: `上位${percent}%` });

export const recapStats: Record<string, { value: Record<Locale, string>; note: Record<Locale, string> }> = {
  'AtCoder Algorithm (Cyan)': { value: top(9), note: activeUsers },
  'AtCoder Algorithm (Green)': { value: top(18), note: activeUsers },
  'AtCoder Heuristic (Cyan)': { value: top(23), note: activeUsers },
  'NHK Student Robocon 2023 Runner-up': { value: { en: '2nd place', zh: '第 2 名', ja: '2位' }, note: { en: 'of 22 teams', zh: '共 22 支队伍', ja: '22チーム中' } },
  'ICPC2023 Asia Yokohama Regional': { value: top(17), note: { en: '50 of 301 teams advanced from the domestic round', zh: '国内预选 301 支队伍中 50 支晋级', ja: '国内予選301チーム中50チームが進出' } },
};

/** Slides for what is not an entry on the timeline. `label` stands in for the month. */
export const recapCeremonies: { date: string; label?: Record<Locale, string>; art: RecapArt; text: Record<Locale, { title: string; desc: string }> }[] = [
  {
    date: '2025-03',
    art: { name: 'graduation' },
    text: {
      en: { title: 'Graduated from Tokyo University of Agriculture and Technology', desc: 'Congratulations!' },
      zh: { title: '从东京农工大学毕业', desc: '毕业快乐！' },
      ja: { title: '東京農工大学 卒業', desc: '卒業おめでとう！' },
    },
  },
  {
    date: '2025-04',
    art: { name: 'blossoms' },
    text: {
      en: { title: 'Enrolled at Institute of Science Tokyo', desc: 'A new start under the cherry blossoms.' },
      zh: { title: '进入东京科学大学', desc: '樱花下的新起点。' },
      ja: { title: '東京科学大学 入学', desc: '桜の季節に、新しいスタート。' },
    },
  },
  {
    date: '2025-09',
    art: { name: 'gate' },
    text: {
      en: { title: 'Entered Tsinghua University', desc: 'The next chapter, in Beijing.' },
      zh: { title: '进入清华大学', desc: '在北京，开启新篇章。' },
      ja: { title: '清華大学 入学', desc: '次の舞台は、北京。' },
    },
  },
  {
    date: '2026-12',
    label: { en: 'Now', zh: '现在', ja: '現在' },
    art: { name: 'game' },
    text: {
      en: { title: 'Thesis: optimization × cooperative games', desc: 'Where game theory meets mathematical optimization.' },
      zh: { title: '论文课题：优化 × 合作博弈', desc: '博弈论与数学优化的交汇。' },
      ja: { title: '論文テーマ：最適化 × 協力ゲーム', desc: 'ゲーム理論と数理最適化をつなぐ研究。' },
    },
  },
  {
    date: '2026-12',
    label: { en: 'Now', zh: '现在', ja: '現在' },
    art: { name: 'eeg' },
    text: {
      en: { title: 'Thesis: recognizing emotion from EEG', desc: 'Affective computing: machine-learning algorithms that read feelings from brain waves.' },
      zh: { title: '论文课题：基于脑电的情绪识别', desc: '情感计算：用机器学习算法从脑电波中识别情绪。' },
      ja: { title: '論文テーマ：脳波からの感情認識', desc: '感情コンピューティング。脳波（EEG）から感情を読み取る機械学習アルゴリズムの研究。' },
    },
  },
];

/** The colours a year opens and closes on. */
export const recapColors: Record<number, { bg: string; fg: string }> = {
  2026: { bg: '#a92d33', fg: '#fbf4e6' },
  2025: { bg: '#26315c', fg: '#fbf4e6' },
  2024: { bg: '#245c46', fg: '#fbf4e6' },
  2023: { bg: '#ecc678', fg: '#1d1a26' },
};

export type RecapArt =
  | { name: 'game' | 'eeg' | 'graduation' | 'blossoms' | 'gate' | 'tour' | 'map' | 'build' | 'digest' | 'orienteering' | 'rings' | 'edges' | 'tree' | 'team' }
  | { name: 'stairs'; from: number; to: number }
  | { name: 'hanzi'; level: number }
  | { name: 'icon'; icon: string };

/** The drawing for each achievement, by its English title. Without one, its icon is shown. */
export const recapArt: Record<string, RecapArt> = {
  'Passed HSK Level 6': { name: 'hanzi', level: 6 },
  'AtCoder Algorithm (Cyan)': { name: 'stairs', from: 2, to: 3 },
  'Nomura Research Institute (NRI) IT Solution Internship': { name: 'digest' },
  'GAME FREAK Build Optimization Internship': { name: 'build' },
  'LINEYahoo Software Engineer Internship': { name: 'map' },
  'AtCoder Heuristic (Cyan)': { name: 'tour' },
  'Obtained HSK Level 5': { name: 'hanzi', level: 5 },
  'Departmental Outstanding Graduation Thesis Award': { name: 'orienteering' },
  'AtCoder Algorithm (Green)': { name: 'stairs', from: 0, to: 2 },
  'ICPC2023 Asia Yokohama Regional': { name: 'team' },
  'Applied Information Technology Engineer': { name: 'tree' },
  'CG Engineer Certification (Expert)': { name: 'edges' },
  'NHK Student Robocon 2023 Runner-up': { name: 'rings' },
};
