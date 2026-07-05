export const Colors = {
  primary: '#001F61',
  primaryMuted: 'rgba(0, 31, 97, 0.5)',
  primarySoft: 'rgba(0, 31, 97, 0.7)',
  primaryShadow: 'rgba(0, 31, 97, 0.25)',
  white: '#FFFFFF',
  whiteSoft: 'rgba(255, 255, 255, 0.2)',
  textBody: '#383838',
  placeholder: '#D9D9D9',
  border: 'rgba(0, 31, 97, 0.5)',
  shadow: 'rgba(0, 0, 0, 0.25)',
} as const;

export const FontFamily = {
  logo: 'NanumBrushScript',
  thin: 'Pretendard-Thin',
  extraLight: 'Pretendard-ExtraLight',
  light: 'Pretendard-Light',
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semiBold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
} as const;

export const FontSize = {
  xs: 12,
  sm: 14,
  base: 17,
  md: 18,
  lg: 20,
  xl: 22,
  logoSmall: 30,
  logoLarge: 90,
} as const;

export const LetterSpacing = {
  default: '10%',
} as const;

export const Spacing = {
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

// Figma desktop web frame reference sizes
export const FrameSize = {
  wide: { width: 1655, height: 1050 },
  standard: { width: 1343, height: 954 },
} as const;
