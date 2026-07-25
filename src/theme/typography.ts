import { TextStyle } from 'react-native';

export const typography = {
  hero: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -0.6,
    lineHeight: 40,
  } satisfies TextStyle,
  title: {
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.3,
    lineHeight: 26,
  } satisfies TextStyle,
  body: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 22,
  } satisfies TextStyle,
  caption: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  } satisfies TextStyle,
  mono: {
    fontSize: 13,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    lineHeight: 18,
  } satisfies TextStyle,
  cta: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1.2,
  } satisfies TextStyle,
} as const;
