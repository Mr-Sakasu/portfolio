import type { Locale } from '../i18n';

/** Copy for the `focus` home layout. Facts here also appear in timeline.ts and skills.ts. */
interface FocusCopy {
  viewWork: string;
  research: string;
  selected: string;
  others: string;
  career: string;
  showAll: string;
  skills: string;
  interests: string;
  levels: Record<3 | 2 | 1, string>;
  themes: { title: string; desc: string; note?: { label: string; href: string } }[];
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
    showAll: 'すべての経歴を見る',
    skills: 'スキル',
    interests: '趣味と実験',
    levels: { 3: '得意', 2: '制作で使用', 1: '触れたことがある' },
    themes: [
      { title: '数理最適化', desc: '卒業論文では、最適化アルゴリズムをC++とGurobiで実装しました。', note: { label: '学科内優秀卒業論文賞', href: thesisAward } },
      { title: '感情コンピューティング', desc: '機械学習による感情認識アルゴリズムを、Pythonで実装しています。', note: { label: '日中ダブルディグリーに向けて研究中', href: doubleDegree } },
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
    showAll: 'Show everything',
    skills: 'Skills',
    interests: 'Interests',
    levels: { 3: 'Strongest', 2: 'Built with', 1: 'Familiar with' },
    themes: [
      { title: 'Mathematical optimization', desc: 'My undergraduate thesis implemented optimization algorithms in C++ and Gurobi.', note: { label: 'Departmental Outstanding Graduation Thesis Award', href: thesisAward } },
      { title: 'Affective computing', desc: 'I implement machine-learning emotion recognition algorithms in Python.', note: { label: 'Working toward a Japan–China double degree', href: doubleDegree } },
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
    showAll: '查看全部经历',
    skills: '技能',
    interests: '兴趣与实验',
    levels: { 3: '擅长', 2: '用于制作', 1: '接触过' },
    themes: [
      { title: '数理优化', desc: '本科毕业论文中使用 C++ 与 Gurobi 实现了优化算法。', note: { label: '系内优秀毕业论文奖', href: thesisAward } },
      { title: '情感计算', desc: '使用 Python 实现基于机器学习的情绪识别算法。', note: { label: '正在攻读中日双学位', href: doubleDegree } },
    ],
    sceneNote: '像素风景',
    starsNote: '今晚的星空',
    playlistNote: '正在听的歌',
    playgroundNote: '可交互的演示',
  },
};
