import { DarkVariant } from '../types/models';

export interface ThemeColors {
  isDark: boolean;
  // Screen gradients & ambient orbs
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  orbMint: string;
  orbCream: string;
  // Text hierarchy
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  // Apple Liquid Glass surfaces
  glassBg: string;
  glassBgStrong: string;
  glassBorder: string;
  glassHighlight: string;
  shadowColor: string;
  // Brand & accents
  primary: string;
  primaryLight: string;
  primaryGradientStart: string;
  primaryGradientEnd: string;
  // Semantic pills
  sagePillBg: string;
  sagePillText: string;
  amberPillBg: string;
  amberPillText: string;
  amberBannerBgStart: string;
  amberBannerBgEnd: string;
  amberBannerBorder: string;
  amberBannerSub: string;
  coralPillBg: string;
  coralPillText: string;
  // Utility pills (top header)
  privacyPillBg: string;
  privacyPillBorder: string;
  privacyPillText: string;
  utilityPillBgStart: string;
  utilityPillBgEnd: string;
  utilityPillBorder: string;
  utilityIcon: string;
  // Rings & controls
  ringTrack: string;
  checkDoneBg: string;
  checkDoneIcon: string;
  checkTodoBorder: string;
  // Bottom Floating Liquid Glass Nav
  navBg: string;
  navBorder: string;
  navIconIdle: string;
  navIconActive: string;
  // Inputs & dividers
  inputBg: string;
  divider: string;
}

export const LIGHT_THEME: ThemeColors = {
  isDark: false,
  bgTop: '#F5F4EE',
  bgMid: '#EFF2EE',
  bgBottom: '#EBF1EC',
  orbMint: 'rgba(184, 224, 202, 0.52)',
  orbCream: 'rgba(243, 232, 212, 0.72)',

  textPrimary: '#13241C',
  textSecondary: '#47554D',
  textMuted: '#637169',
  textInverse: '#FFFFFF',

  glassBg: 'rgba(255, 255, 255, 0.78)',
  glassBgStrong: 'rgba(255, 255, 255, 0.90)',
  glassBorder: 'rgba(255, 255, 255, 0.95)',
  glassHighlight: 'rgba(255, 255, 255, 1)',
  shadowColor: '#182E23',

  primary: '#2A684B',
  primaryLight: '#3B8461',
  primaryGradientStart: '#357A58',
  primaryGradientEnd: '#245B40',

  sagePillBg: '#DFEFE5',
  sagePillText: '#2A684B',
  amberPillBg: '#F4E6CE',
  amberPillText: '#9A6922',
  amberBannerBgStart: 'rgba(249, 241, 228, 0.92)',
  amberBannerBgEnd: 'rgba(244, 232, 212, 0.78)',
  amberBannerBorder: 'rgba(219, 187, 138, 0.58)',
  amberBannerSub: '#7C6A50',
  coralPillBg: '#FCEAE8',
  coralPillText: '#992D27',

  privacyPillBg: 'rgba(232, 217, 192, 0.62)',
  privacyPillBorder: 'rgba(255, 255, 255, 0.78)',
  privacyPillText: '#7D5E2F',
  utilityPillBgStart: 'rgba(242, 232, 214, 0.88)',
  utilityPillBgEnd: 'rgba(229, 208, 174, 0.74)',
  utilityPillBorder: 'rgba(255, 255, 255, 0.88)',
  utilityIcon: '#463A28',

  ringTrack: 'rgba(18, 35, 27, 0.08)',
  checkDoneBg: '#306F50',
  checkDoneIcon: '#FFFFFF',
  checkTodoBorder: '#C7CFC9',

  navBg: 'rgba(255, 255, 255, 0.88)',
  navBorder: 'rgba(255, 255, 255, 0.98)',
  navIconIdle: '#717F77',
  navIconActive: '#1E5A3E',

  inputBg: 'rgba(18, 35, 27, 0.04)',
  divider: 'rgba(18, 35, 27, 0.07)',
};

export const DARK_THEMES: Record<DarkVariant, ThemeColors> = {
  midnight: {
    isDark: true,
    bgTop: '#0A0F1A',
    bgMid: '#0E1525',
    bgBottom: '#090D16',
    orbMint: 'rgba(92, 152, 255, 0.20)',
    orbCream: 'rgba(96, 212, 184, 0.14)',

    textPrimary: '#F2F6FC',
    textSecondary: '#C5D1E4',
    textMuted: '#8B9BB5',
    textInverse: '#07191E',

    glassBg: 'rgba(24, 34, 54, 0.74)',
    glassBgStrong: 'rgba(18, 26, 44, 0.94)',
    glassBorder: 'rgba(164, 196, 255, 0.16)',
    glassHighlight: 'rgba(210, 228, 255, 0.11)',
    shadowColor: '#000000',

    primary: '#64DFC0',
    primaryLight: '#84ECD2',
    primaryGradientStart: '#64DFC0',
    primaryGradientEnd: '#38B3A2',

    sagePillBg: 'rgba(94, 224, 190, 0.16)',
    sagePillText: '#74E6C8',
    amberPillBg: 'rgba(246, 194, 102, 0.16)',
    amberPillText: '#F5C874',
    amberBannerBgStart: 'rgba(50, 44, 38, 0.74)',
    amberBannerBgEnd: 'rgba(32, 32, 42, 0.82)',
    amberBannerBorder: 'rgba(245, 200, 116, 0.26)',
    amberBannerSub: '#C2C4D4',
    coralPillBg: 'rgba(224, 92, 92, 0.20)',
    coralPillText: '#FCA5A5',

    privacyPillBg: 'rgba(120, 170, 255, 0.14)',
    privacyPillBorder: 'rgba(120, 170, 255, 0.25)',
    privacyPillText: '#A6C8FF',
    utilityPillBgStart: 'rgba(164, 196, 255, 0.10)',
    utilityPillBgEnd: 'rgba(164, 196, 255, 0.05)',
    utilityPillBorder: 'rgba(164, 196, 255, 0.16)',
    utilityIcon: '#DCE8FF',

    ringTrack: 'rgba(255, 255, 255, 0.09)',
    checkDoneBg: '#64DFC0',
    checkDoneIcon: '#07191E',
    checkTodoBorder: 'rgba(180, 204, 240, 0.26)',

    navBg: 'rgba(18, 26, 44, 0.90)',
    navBorder: 'rgba(164, 196, 255, 0.18)',
    navIconIdle: '#7E8FA8',
    navIconActive: '#74E6C8',

    inputBg: 'rgba(164, 196, 255, 0.07)',
    divider: 'rgba(164, 196, 255, 0.10)',
  },

  obsidian: {
    isDark: true,
    bgTop: '#090A0D',
    bgMid: '#0D0F13',
    bgBottom: '#08090C',
    orbMint: 'rgba(110, 216, 162, 0.15)',
    orbCream: 'rgba(255, 255, 255, 0.05)',

    textPrimary: '#F5F7FA',
    textSecondary: '#C8CFD9',
    textMuted: '#8B93A1',
    textInverse: '#08120D',

    glassBg: 'rgba(26, 29, 35, 0.78)',
    glassBgStrong: 'rgba(20, 22, 27, 0.96)',
    glassBorder: 'rgba(255, 255, 255, 0.11)',
    glassHighlight: 'rgba(255, 255, 255, 0.12)',
    shadowColor: '#000000',

    primary: '#6ED8A2',
    primaryLight: '#8FE5B8',
    primaryGradientStart: '#6ED8A2',
    primaryGradientEnd: '#47B47F',

    sagePillBg: 'rgba(94, 212, 152, 0.15)',
    sagePillText: '#7EE2AE',
    amberPillBg: 'rgba(240, 188, 94, 0.16)',
    amberPillText: '#F2C46D',
    amberBannerBgStart: 'rgba(46, 38, 25, 0.74)',
    amberBannerBgEnd: 'rgba(29, 25, 20, 0.80)',
    amberBannerBorder: 'rgba(242, 196, 109, 0.25)',
    amberBannerSub: '#C2B39B',
    coralPillBg: 'rgba(220, 88, 88, 0.20)',
    coralPillText: '#FCA5A5',

    privacyPillBg: 'rgba(255, 255, 255, 0.06)',
    privacyPillBorder: 'rgba(255, 255, 255, 0.12)',
    privacyPillText: '#A8B3C2',
    utilityPillBgStart: 'rgba(255, 255, 255, 0.08)',
    utilityPillBgEnd: 'rgba(255, 255, 255, 0.04)',
    utilityPillBorder: 'rgba(255, 255, 255, 0.13)',
    utilityIcon: '#E5E9F0',

    ringTrack: 'rgba(255, 255, 255, 0.09)',
    checkDoneBg: '#6ED8A2',
    checkDoneIcon: '#08120D',
    checkTodoBorder: 'rgba(255, 255, 255, 0.24)',

    navBg: 'rgba(22, 24, 30, 0.90)',
    navBorder: 'rgba(255, 255, 255, 0.13)',
    navIconIdle: '#7F8794',
    navIconActive: '#FFFFFF',

    inputBg: 'rgba(255, 255, 255, 0.06)',
    divider: 'rgba(255, 255, 255, 0.08)',
  },

  titanium: {
    isDark: true,
    bgTop: '#131210',
    bgMid: '#171513',
    bgBottom: '#100F0D',
    orbMint: 'rgba(226, 184, 120, 0.16)',
    orbCream: 'rgba(124, 168, 144, 0.11)',

    textPrimary: '#F6F3EE',
    textSecondary: '#D2C9BC',
    textMuted: '#9C9489',
    textInverse: '#1A150E',

    glassBg: 'rgba(35, 32, 28, 0.80)',
    glassBgStrong: 'rgba(26, 24, 21, 0.96)',
    glassBorder: 'rgba(245, 232, 210, 0.12)',
    glassHighlight: 'rgba(255, 246, 232, 0.10)',
    shadowColor: '#000000',

    primary: '#E3BE82',
    primaryLight: '#F0D19C',
    primaryGradientStart: '#E8C589',
    primaryGradientEnd: '#C49854',

    sagePillBg: 'rgba(132, 194, 158, 0.16)',
    sagePillText: '#9AD4B2',
    amberPillBg: 'rgba(232, 184, 108, 0.18)',
    amberPillText: '#ECC47F',
    amberBannerBgStart: 'rgba(58, 45, 29, 0.78)',
    amberBannerBgEnd: 'rgba(40, 32, 22, 0.84)',
    amberBannerBorder: 'rgba(236, 196, 127, 0.28)',
    amberBannerSub: '#C8B89E',
    coralPillBg: 'rgba(218, 96, 86, 0.20)',
    coralPillText: '#F8A9A1',

    privacyPillBg: 'rgba(232, 198, 142, 0.12)',
    privacyPillBorder: 'rgba(232, 198, 142, 0.22)',
    privacyPillText: '#DEC192',
    utilityPillBgStart: 'rgba(245, 232, 210, 0.09)',
    utilityPillBgEnd: 'rgba(245, 232, 210, 0.04)',
    utilityPillBorder: 'rgba(245, 232, 210, 0.15)',
    utilityIcon: '#EDE6DB',

    ringTrack: 'rgba(245, 232, 210, 0.10)',
    checkDoneBg: '#89C9A5',
    checkDoneIcon: '#101A14',
    checkTodoBorder: 'rgba(245, 232, 210, 0.25)',

    navBg: 'rgba(31, 28, 25, 0.92)',
    navBorder: 'rgba(245, 232, 210, 0.14)',
    navIconIdle: '#8F877C',
    navIconActive: '#E8C589',

    inputBg: 'rgba(245, 232, 210, 0.06)',
    divider: 'rgba(245, 232, 210, 0.09)',
  },
};

export const DARK_THEME: ThemeColors = DARK_THEMES.midnight;
