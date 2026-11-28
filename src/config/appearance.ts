/** Change these independently, then rebuild. No browser preference overrides them. */
export interface SiteAppearance {
  homeLayout: 'journal' | 'bento';
  palette: 'winter' | 'autumn' | 'summer';
  background: 'snow' | 'autumn' | 'fireworks' | 'none';
  intro: boolean;
}

export const siteAppearance: SiteAppearance = {
  homeLayout: 'journal',
  palette: 'winter',
  background: 'snow',
  intro: true,
};

export const paletteDetails = {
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
