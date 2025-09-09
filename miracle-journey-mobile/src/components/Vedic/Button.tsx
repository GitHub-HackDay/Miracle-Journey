import React from 'react';
import { TouchableOpacity, StyleSheet, TextStyle, ViewStyle, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Text } from '../StyledComponents';
import { COLORS, BORDER_RADIUS, FONT_WEIGHTS, FONT_SIZES, SPACING } from '../../styles/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  variant?: 'primary' | 'outline';
}

const Button: React.FC<ButtonProps> = ({ title, onPress, style, textStyle, disabled, variant = 'primary' }) => {
  if (variant === 'outline') {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.outlineContainer, style]}>
        <View style={styles.outlineInner}>
            <Text style={[styles.outlineText, textStyle, disabled && styles.disabledText]}>{title}</Text>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.container, style]}>
      <LinearGradient
        colors={disabled ? [COLORS.background, COLORS.backgroundSecondary] : (COLORS.gradientAccent as any)}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={[styles.text, textStyle, disabled && styles.disabledText]}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.round,
    overflow: 'hidden',
  },
  gradient: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: COLORS.textInverse,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.lg,
  },
  disabledText: {
    color: COLORS.textTertiary,
  },
  outlineContainer: {
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.accent,
    backgroundColor: 'transparent',
  },
  outlineInner: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineText: {
    color: COLORS.accent,
    fontWeight: FONT_WEIGHTS.bold,
    fontSize: FONT_SIZES.lg,
  },
});

export default Button;
