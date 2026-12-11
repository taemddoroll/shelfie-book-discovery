export const colors = {
  background: '#FBF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#F1ECE3',
  border: '#E6DFD3',

  primary: '#6B4226',
  primaryDark: '#4A2C19',
  primaryLight: '#A97C50',
  accent: '#C9A24B',

  text: '#2B211A',
  textMuted: '#6F6459',
  textInverse: '#FFFFFF',

  success: '#3A7D44',
  error: '#B3261E',
  warning: '#B8860B',

  overlay: 'rgba(43, 33, 26, 0.5)',
  disabled: '#C9C1B4',
} as const;

export type ColorToken = keyof typeof colors;
