import {
  Pressable,
  StyleSheet,
  ViewStyle,
  type PressableProps,
} from 'react-native';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme/colors';
import { radii, spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

type Variant = 'primary' | 'ghost' | 'outline';

type Props = PressableProps & {
  label: string;
  variant?: Variant;
  style?: ViewStyle;
};

export function Button({
  label,
  variant = 'primary',
  style,
  disabled,
  ...rest
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'ghost' && styles.ghost,
        variant === 'outline' && styles.outline,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      <Text
        variant={variant === 'primary' ? 'cta' : 'body'}
        style={[
          variant === 'primary' && styles.primaryLabel,
          variant === 'ghost' && styles.ghostLabel,
          variant === 'outline' && styles.outlineLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radii.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  primary: {
    backgroundColor: colors.accent,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  disabled: {
    opacity: 0.45,
  },
  primaryLabel: {
    color: colors.accentText,
    ...typography.cta,
  },
  ghostLabel: {
    color: colors.textMuted,
  },
  outlineLabel: {
    color: colors.text,
    fontWeight: '600',
  },
});
