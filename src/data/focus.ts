import type { Locale } from '../i18n';

/** Copy for the `focus` home layout. Facts here also appear in timeline.ts and skills.ts. */
interface FocusCopy {
  viewWork: string;
  research: string;
  selected: string;
  others: string;
  career: string;
  skills: string;
  interests: string;
  levels: Record<3 | 2 | 1, string>;
  themes: { art: 'optimization' | 'affective'; alt: string; title: string; desc: string; note?: { label: string; href: string } }[];
  sceneNote: string;
  starsNote: string;
  playlistNote: string;
  playgroundNote: string;
}

const thesisAward = 'https://tuat-dousoukai.org/wp01/wp-content/uploads/2025/05/4b93dfef8ab24685f946c29d69075c26.pdf';
const doubleDegree = 'http://www.ipo.titech.ac.jp/tsinghua/2026/11/10/newsletter-no-2026-01.html';

export const focusCopy: Record<Locale, FocusCopy> = {
  ja: {
    viewWork: 'プロジェクトを見る',
    research: '研究',
    selected: 'プロジェクト',
    others: 'そのほか',
    career: '経歴',
    skills: 'スキル',
    interests: '趣味と実験',
    levels: { 3: '得意', 2: '制作で使用', 1: '触れたことがある' },
    themes: [
      { art: 'optimization', alt: '制約で切り出された凸多面体の頂点をたどり、最適解に着くまでの図', title: '最適化 × 協力ゲーム', desc: '卒業論文では、最適化アルゴリズムをC++とGurobiで実装しました。', note: { label: '学科内優秀卒業論文賞', href: thesisAward } },
      { art: 'affective', alt: '頭皮の電極どうしを結んだグラフと、δ・θ・α・β・γ帯域の脳波の図', title: '感情コンピューティング', desc: '脳波（EEG）から感情を認識する機械学習アルゴリズムを、Pythonで実装しています。', note: { label: '日中ダブルディグリーに向けて研究中', href: doubleDegree } },
    ],
    sceneNote: 'ドット絵の風景',
    starsNote: '今夜の星空',
    playlistNote: '聴いている曲',
    playgroundNote: '触れるデモ',
  },
  en: {
    viewWork: 'View projects',
    research: 'Research',
    selected: 'Projects',
    others: 'More projects',
    career: 'Experience',
    skills: 'Skills',
    interests: 'Interests',
    levels: { 3: 'Strongest', 2: 'Built with', 1: 'Familiar with' },
    themes: [
      { art: 'optimization', alt: 'A path along the corners of a convex polytope to the optimum', title: 'Optimization × cooperative games', desc: 'My undergraduate thesis implemented optimization algorithms in C++ and Gurobi.', note: { label: 'Departmental Outstanding Graduation Thesis Award', href: thesisAward } },
      { art: 'affective', alt: 'Scalp electrodes joined as a graph, beside EEG in the delta, theta, alpha, beta and gamma bands', title: 'Affective computing', desc: 'I implement machine-learning algorithms in Python that recognize emotion from EEG.', note: { label: 'Working toward a Japan–China double degree', href: doubleDegree } },
    ],
    sceneNote: 'Pixel-art landscapes',
    starsNote: "Tonight's sky",
    playlistNote: 'What I listen to',
    playgroundNote: 'Demos to play with',
  },
  zh: {
    viewWork: '查看项目',
    research: '研究',
    selected: '项目',
    others: '其他项目',
    career: '经历',
    skills: '技能',
    interests: '兴趣与实验',
    levels: { 3: '擅长', 2: '用于制作', 1: '接触过' },
    themes: [
      { art: 'optimization', alt: '沿凸多面体顶点走向最优解的示意图', title: '优化 × 合作博弈', desc: '本科毕业论文中使用 C++ 与 Gurobi 实现了优化算法。', note: { label: '系内优秀毕业论文奖', href: thesisAward } },
      { art: 'affective', alt: '头皮电极连成的图，以及 δ、θ、α、β、γ 频段脑电信号的示意图', title: '情感计算', desc: '使用 Python 实现基于脑电（EEG）的机器学习情绪识别算法。', note: { label: '正在攻读中日双学位', href: doubleDegree } },
    ],
    sceneNote: '像素风景',
    starsNote: '今晚的星空',
    playlistNote: '正在听的歌',
    playgroundNote: '可交互的演示',
  },
};
