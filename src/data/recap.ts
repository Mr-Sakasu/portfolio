import type { Locale } from '../i18n';

/**
 * A written recap for each finished year. The entries listed under it come
 * from timeline.ts, so a year here needs only its headline and summary, plus
 * its colours and drawings for the full-page story below.
 */
export interface YearRecap {
  year: number;
  headline: string;
  summary: string;
}

/** Newest first. */
export const recapData: Record<Locale, YearRecap[]> = {
  en: [
    {
      year: 2026,
      headline: 'Three internships, cyan twice, and HSK Level 6',
      summary: 'I interned at LINEYahoo, GAME FREAK and NRI, working on map data, build optimization and a system for keeping up with technology news. On AtCoder I reached cyan in heuristic contests in June and in algorithm contests in November. In December I passed HSK Level 6, the level after the one I obtained in 2025. My thesis work is now on optimization in cooperative games and on recognizing emotion from EEG.',
    },
    {
      year: 2025,
      headline: 'One graduation and two new universities',
      summary: 'In March I graduated from Tokyo University of Agriculture and Technology, and my undergraduate thesis, on finding optimal routes for the orienteering problem with dynamic discretization discovery, received the departmental outstanding thesis award. I enrolled at Institute of Science Tokyo in April, obtained HSK Level 5 in August, and entered Tsinghua University in September.',
    },
    {
      year: 2024,
      headline: 'Green on AtCoder',
      summary: 'After ICPC at the end of 2023, I kept going with competitive programming and reached green in AtCoder algorithm contests in March.',
    },
    {
      year: 2023,
      headline: 'Robocon runner-up, ICPC, and two certifications',
      summary: 'Our team finished second at NHK Student Robocon, where I worked on control programs, including the one for the ER injection mechanism. I then passed the CG Engineer (Expert) and Applied Information Technology Engineer exams, and ended the year at the ICPC Asia Yokohama Regional. My teammates carried me at both contests.',
    },
  ],
  zh: [
    {
      year: 2026,
      headline: '三段实习、两个青名，以及 HSK 六级',
      summary: '先后在 LINEYahoo、GAME FREAK 和野村综合研究所（NRI）实习，内容分别是地图数据处理、构建效率优化和技术信息收集的自动化。AtCoder 方面，6 月启发式竞赛达到青名，11 月算法竞赛也达到青名。12 月通过了 HSK 六级，比 2025 年又进了一级。目前的论文课题是优化与合作博弈，以及基于脑电的情绪识别。',
    },
    {
      year: 2025,
      headline: '一次毕业，两所新大学',
      summary: '3 月从东京农工大学毕业，以 Dynamic Discretization Discovery 求解定向越野问题（Orienteering Problem）最优路径的本科毕业论文获得系内优秀毕业论文奖。4 月进入东京科学大学，8 月取得 HSK 五级证书，9 月进入清华大学。',
    },
    {
      year: 2024,
      headline: 'AtCoder 绿名',
      summary: '2023 年底参加 ICPC 之后继续打算法竞赛，3 月在 AtCoder 算法竞赛中达到绿名。',
    },
    {
      year: 2023,
      headline: '机器人大赛亚军、ICPC 和两项资格考试',
      summary: '团队在 NHK 学生机器人大赛中获得亚军，我参与了 ER 发射机构等控制程序的设计。之后通过了 CG 工程师认证（专家级）和应用信息技术工程师考试，年末参加了 ICPC 亚洲横滨赛区。两场比赛都是被队友带飞的。',
    },
  ],
  ja: [
    {
      year: 2026,
      headline: '3社のインターン、2つの水色、HSK 6級',
      summary: 'LINEヤフー、GAME FREAK、野村総合研究所（NRI）のインターンに参加し、地図情報の統計処理、ビルドの効率化、技術情報収集の自動化に取り組みました。AtCoderでは6月にHeuristic、11月にAlgorithmで水色に到達。12月には、前年の5級に続いてHSK 6級に合格しました。現在は、最適化と協力ゲーム、そして脳波からの感情認識をテーマに論文に取り組んでいます。',
    },
    {
      year: 2025,
      headline: '卒業、そして2つの大学へ',
      summary: '3月に東京農工大学を卒業し、Dynamic Discretization Discoveryでオリエンテーリング問題の最適経路を求めた卒業論文で、学科内優秀卒業論文賞を受賞しました。4月に東京科学大学へ入学、8月にHSK 5級を取得し、9月には清華大学に入学しました。',
    },
    {
      year: 2024,
      headline: 'AtCoderで緑色に',
      summary: '2023年末のICPCのあとも競技プログラミングを続け、3月にAtCoderのAlgorithmで緑色に到達しました。',
    },
    {
      year: 2023,
      headline: 'ロボコン準優勝、ICPC出場、2つの資格',
      summary: 'NHK学生ロボコンでチームが準優勝し、自分はER射出機構などの制御プログラムを設計しました。その後、CGエンジニア検定エキスパートと応用情報技術者試験に合格し、年末にはICPC Asia Yokohama Regionalに出場。どちらの大会も、チームメイトにキャリーされました。',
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
