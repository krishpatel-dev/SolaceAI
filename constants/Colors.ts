export const Colors = {
  // ── Backgrounds (Warm Calm Cream / Ivory) ───────────
  background: '#FAF8F5',
  backgroundAlt: '#F3EFE8',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F4EE',
  card: '#FFFFFF',

  // ── Pastel Container Backgrounds (Android 16 Expressive) ──
  cardPeach: '#FFF3ED',
  cardPeachBorder: '#FDE1D3',
  cardMint: '#F0FDF4',
  cardMintBorder: '#D1FAE5',
  cardLavender: '#F5F3FF',
  cardLavenderBorder: '#E9D5FF',
  cardSky: '#F0F9FF',
  cardSkyBorder: '#BAE6FD',
  cardButter: '#FEFCE8',
  cardButterBorder: '#FEF08A',
  cardRose: '#FFF1F2',
  cardRoseBorder: '#FECDD3',

  // ── Brand & Primary Accents ─────────────────────────
  primary: '#7C3AED',
  primaryLight: '#8B5CF6',
  primaryDark: '#6D28D9',
  primaryGlow: 'rgba(124, 58, 237, 0.15)',
  primarySoft: '#EDE9FE',

  // ── Joyful Energetic Accents ────────────────────────
  coral: '#FF7243',
  coralLight: '#FF8A65',
  coralSoft: '#FFEBE0',
  coralGlow: 'rgba(255, 114, 67, 0.20)',

  mint: '#10B981',
  mintLight: '#34D399',
  mintSoft: '#D1FAE5',

  sky: '#0284C7',
  skyLight: '#38BDF8',
  skySoft: '#E0F2FE',

  amber: '#D97706',
  amberLight: '#F59E0B',
  amberSoft: '#FEF3C7',

  rose: '#E11D48',
  roseLight: '#FB7185',
  roseSoft: '#FFE4E6',

  // ── High Contrast Typography ────────────────────────
  textPrimary: '#1E1B2E',
  textSecondary: '#645E7A',
  textMuted: '#9E98B0',
  textInverse: '#FFFFFF',

  // ── Borders & Glass ─────────────────────────────────
  border: 'rgba(0, 0, 0, 0.06)',
  borderLight: 'rgba(0, 0, 0, 0.04)',
  glass: 'rgba(255, 255, 255, 0.85)',
  glassStrong: 'rgba(255, 255, 255, 0.95)',
  glassBorder: 'rgba(0, 0, 0, 0.06)',

  // ── Mood Colors (Bright & Cheerful) ─────────────────
  moodGreat: '#10B981',
  moodGood: '#7C3AED',
  moodOkay: '#F59E0B',
  moodBad: '#F97316',
  moodTerrible: '#EF4444',

  // ── Tab Bar (Material Expressive Capsule) ────────────
  tabBarBg: '#1E1B2E',
  tabBarPill: '#2D2942',
  tabActive: '#FFFFFF',
  tabInactive: '#9E98B0',

  // ── Functional ──────────────────────────────────────
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#0284C7',

  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
} as const;

export const Gradients = {
  background: ['#FAF8F5', '#F5EFE6'] as const,
  splash: ['#FFF8F0', '#FDEEE0', '#FAF8F5'] as const,
  primary: ['#7C3AED', '#EC4899'] as const,
  coral: ['#FF8A65', '#FF5E62'] as const,
  sunshine: ['#F59E0B', '#FF8A65'] as const,
  mint: ['#34D399', '#059669'] as const,
  sky: ['#38BDF8', '#6366F1'] as const,
  card: ['#FFFFFF', '#FFFFFF'] as const,
  cardDark: ['#FFFFFF', '#FAF8F5'] as const,
  cardPeach: ['#FFF7F2', '#FFEDE3'] as const,
  cardMint: ['#F2FBF6', '#E6F8EE'] as const,
  cardLavender: ['#F8F5FF', '#F1EBFE'] as const,
  cardSky: ['#F0F9FF', '#E4F3FD'] as const,
  orbCore: ['#FFD166', '#FF8A65', '#EC4899'] as const,
  lumaJoy: ['#FDE047', '#FB923C', '#F43F5E'] as const,
};
