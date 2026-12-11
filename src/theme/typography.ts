import {Platform} from 'react-native';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

export const typography = {
  fontFamily,
  heading: {
    fontFamily,
    fontSize: 26,
    fontWeight: '700' as const,
    lineHeight: 32,
  },
  title: {
    fontFamily,
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily,
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 22,
  },
  body: {
    fontFamily,
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 21,
  },
  caption: {
    fontFamily,
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 18,
  },
  label: {
    fontFamily,
    fontSize: 13,
    fontWeight: '600' as const,
    lineHeight: 16,
  },
};
