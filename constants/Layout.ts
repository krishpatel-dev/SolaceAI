import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Layout = {
  window: { width, height },
  isSmallDevice: width < 375,

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    base: 16,
    lg: 20,
    xl: 24,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
  },

  // Border radius (Material 3 Expressive)
  radius: {
    xs: 6,
    sm: 10,
    md: 14,
    base: 18,
    lg: 22,
    xl: 28,
    '2xl': 34,
    full: 9999,
  },

  // Natural warm ambient shadows for bright clean UI
  shadow: {
    sm: {
      shadowColor: '#2D283E',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 2,
    },
    md: {
      shadowColor: '#2D283E',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.07,
      shadowRadius: 16,
      elevation: 4,
    },
    lg: {
      shadowColor: '#2D283E',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.10,
      shadowRadius: 24,
      elevation: 8,
    },
    glow: {
      shadowColor: '#FF7243',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 14,
      elevation: 6,
    },
  },
} as const;
