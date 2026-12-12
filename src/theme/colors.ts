export const lightColors = {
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

// Same warm brand hues, inverted for legibility on a dark background —
// primary/accent are lightened so they still read against dark surfaces,
// so textInverse flips to a dark colour for text drawn on them.
export const darkColors = {
  background: '#17120F',
  surface: '#221B16',
  surfaceAlt: '#2C241D',
  border: '#3D322A',

  primary: '#C99B6A',
  primaryDark: '#8C6239',
  primaryLight: '#E0B98A',
  accent: '#E3BB63',

  text: '#F3ECE2',
  textMuted: '#B3A596',
  textInverse: '#1C1512',

  success: '#5FA86B',
  error: '#E0584E',
  warning: '#D9A23B',

  overlay: 'rgba(0, 0, 0, 0.6)',
  disabled: '#4A3B30',
} as const;

export type ColorPalette = {[K in keyof typeof lightColors]: string};
export type ColorToken = keyof ColorPalette;

// Kept for any remaining static usage; prefer useTheme().colors in components.
export const colors = lightColors;
