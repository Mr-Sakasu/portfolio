import type { Locale } from '../i18n';
import { siteAppearance } from '../config/appearance';

/** What the portrait says, one line per press, in order and then round again. */
const introductions: Record<Locale, string[]> = {
  ja: ['修士2年です', '数理最適化が専門！', '感情コンピューティングも', 'AtCoder 水色', 'ロボコン出てました', '日中ダブルディグリー挑戦中', '中国語も少し（HSK5級）'],
  en: ["I'm a Master's student", 'Mathematical optimization!', 'Affective computing, too', 'AtCoder Cyan', 'Ex-Robocon', 'Aiming for a Japan–China double degree', 'I speak a little Chinese'],
  zh: ['硕士二年级在读', '主攻数理优化！', '也研究情感计算', 'AtCoder 青色', '参加过 Robocon', '正在攻读中日双学位', '会说一点中文（HSK5级）'],
};

const newYearGreeting: Record<Locale, string> = {
  ja: 'あけましておめでとう！',
  en: 'Happy New Year!',
  zh: '新年快乐！',
};

export const avatarLines = (lang: Locale) => (
  siteAppearance.background === 'newyear' ? [newYearGreeting[lang], ...introductions[lang]] : introductions[lang]
);
