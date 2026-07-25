import {
  Text as RNText,
  TextProps as RNTextProps,
  StyleSheet,
} from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

type Variant = keyof typeof typography;

type Props = RNTextProps & {
  variant?: Variant;
  muted?: boolean;
  dim?: boolean;
  accent?: boolean;
  color?: string;
};

export function Text({
  variant = 'body',
  muted,
  dim,
  accent,
  color,
  style,
  ...rest
}: Props) {
  const tone = color
    ? color
    : accent
      ? colors.accent
      : dim
        ? colors.textDim
        : muted
          ? colors.textMuted
          : colors.text;

  return (
    <RNText
      style={[typography[variant], { color: tone }, style]}
      {...rest}
    />
  );
}

export const textStyles = StyleSheet.create({});
