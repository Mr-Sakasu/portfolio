/** Change these independently, then rebuild. No browser preference overrides them. */
export interface SiteAppearance {
  homeLayout: 'focus' | 'journal' | 'bento';
  palette: 'newyear' | 'winter' | 'autumn' | 'summer';
  background: 'newyear' | 'snow' | 'autumn' | 'fireworks' | 'none';
  intro: boolean;
}

export const siteAppearance: SiteAppearance = {
  homeLayout: 'focus',
  palette: 'newyear',
  background: 'newyear',
  intro: true,
};

export const paletteDetails = {
  newyear: {
    color: '#1d1a26',
  },
  winter: {
    color: '#202b46',
  },
  autumn: {
    color: '#181410',
  },
  summer: {
    color: '#0a0e17',
  },
} as const;

export const introStorageKey = `portfolio-intro-${siteAppearance.background}`;
