/**
 * Reusable Styled Components
 * Following React Native best practices for component-based styling
 */

import React from "react";
import {
  Text as RNText,
  TextInput as RNTextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  StyleSheet,
  TextStyle,
  ViewStyle,
  TouchableOpacityProps,
  TextProps,
  ViewProps,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import {
  COLORS,
  FONT_SIZES,
  FONT_WEIGHTS,
  SPACING,
  BORDER_RADIUS,
} from "../styles/theme";
import { createShadow } from "../styles/helpers";

// Input Component
interface InputProps extends Omit<TextInputProps, 'style'> {
  variant?: 'default' | 'outlined' | 'filled';
  size?: 'small' | 'medium' | 'large';
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  containerStyle?: ViewStyle;
  style?: TextStyle | TextStyle[];
}

export const Input: React.FC<InputProps> = ({
  variant = 'default',
  size = 'medium',
  leftIcon,
  rightIcon,
  style,
  containerStyle,
  ...props
}) => {
  const inputStyle = [
    styles.input,
    styles[`input_${variant}`],
    styles[`input_${size}`],
    style,
  ];

  return (
    <View style={[styles.inputContainer, containerStyle]}>
      {leftIcon && (
        <Ionicons
          name={leftIcon}
          size={20}
          color={COLORS.textSecondary}
          style={styles.inputLeftIcon}
        />
      )}
      <RNTextInput
        style={inputStyle}
        placeholderTextColor={COLORS.textTertiary}
        {...props}
      />
      {rightIcon && (
        <Ionicons
          name={rightIcon}
          size={20}
          color={COLORS.textSecondary}
          style={styles.inputRightIcon}
        />
      )}
    </View>
  );
};

// Typography Components
interface StyledTextProps extends TextProps {
  children: React.ReactNode;
  color?: string;
  size?: keyof typeof FONT_SIZES;
  weight?: keyof typeof FONT_WEIGHTS;
}

export const Heading: React.FC<StyledTextProps> = ({
  children,
  style,
  color = COLORS.text,
  size = "xxl",
  weight = "bold",
  ...props
}) => (
  <RNText
    style={[
      styles.heading,
      {
        color,
        fontSize: FONT_SIZES[size],
        fontWeight: FONT_WEIGHTS[weight],
      },
      style,
    ]}
    {...props}
  >
    {children}
  </RNText>
);

export const Subheading: React.FC<StyledTextProps> = ({
  children,
  style,
  color = COLORS.text,
  size = "lg",
  weight = "semiBold",
  ...props
}) => (
  <RNText
    style={[
      styles.subheading,
      {
        color,
        fontSize: FONT_SIZES[size],
        fontWeight: FONT_WEIGHTS[weight],
      },
      style,
    ]}
    {...props}
  >
    {children}
  </RNText>
);

export const Text: React.FC<StyledTextProps> = ({
  children,
  style,
  color = COLORS.text,
  size = "md",
  weight = "normal",
  ...props
}) => (
  <RNText
    style={[
      styles.body,
      {
        color,
        fontSize: FONT_SIZES[size],
        fontWeight: FONT_WEIGHTS[weight],
      },
      style,
    ]}
    {...props}
  >
    {children}
  </RNText>
);

export const Caption: React.FC<StyledTextProps> = ({
  children,
  style,
  color = COLORS.textSecondary,
  size = "sm",
  weight = "normal",
  ...props
}) => (
  <RNText
    style={[
      styles.caption,
      {
        color,
        fontSize: FONT_SIZES[size],
        fontWeight: FONT_WEIGHTS[weight],
      },
      style,
    ]}
    {...props}
  >
    {children}
  </RNText>
);

// Button Components
interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "small" | "medium" | "large";
  isLoading?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  variant = "primary",
  size = "medium",
  isLoading = false,
  leftIcon,
  rightIcon,
  style,
  disabled,
  ...props
}) => {
  const buttonStyle = [
    styles.button,
    size === "small"
      ? styles.buttonSmall
      : size === "large"
      ? styles.buttonLarge
      : styles.buttonMedium,
    variant === "primary"
      ? styles.buttonPrimary
      : variant === "secondary"
      ? styles.buttonSecondary
      : variant === "outline"
      ? styles.buttonOutline
      : styles.buttonGhost,
    disabled && styles.buttonDisabled,
    style,
  ];

  const textStyle = [
    styles.buttonText,
    variant === "primary"
      ? styles.buttonTextPrimary
      : variant === "secondary"
      ? styles.buttonTextSecondary
      : variant === "outline"
      ? styles.buttonTextOutline
      : styles.buttonTextGhost,
    disabled && styles.buttonTextDisabled,
  ];

  return (
    <TouchableOpacity
      style={buttonStyle}
      disabled={disabled || isLoading}
      {...props}
    >
      {leftIcon && (
        <Ionicons
          name={leftIcon}
          size={20}
          color={
            variant === "outline" || variant === "ghost"
              ? COLORS.primary
              : COLORS.text
          }
          style={styles.buttonIconLeft}
        />
      )}
      <RNText style={textStyle}>{isLoading ? "Loading..." : title}</RNText>
      {rightIcon && (
        <Ionicons
          name={rightIcon}
          size={20}
          color={
            variant === "outline" || variant === "ghost"
              ? COLORS.primary
              : COLORS.text
          }
          style={styles.buttonIconRight}
        />
      )}
    </TouchableOpacity>
  );
};

// Card Components
interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: "default" | "elevated" | "outlined";
  padding?: keyof typeof SPACING;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = "default",
  padding = "md",
  style,
  ...props
}) => {
  const cardStyle = [
    styles.card,
    variant === "elevated"
      ? styles.cardElevated
      : variant === "outlined"
      ? styles.cardOutlined
      : styles.cardDefault,
    { padding: SPACING[padding] },
    style,
  ];

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
};

// Container Components
interface ContainerProps extends ViewProps {
  children: React.ReactNode;
  padding?: keyof typeof SPACING;
  gradient?: boolean;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  padding = "md",
  gradient = false,
  style,
  ...props
}) => {
  const containerStyle = [
    styles.container,
    { padding: SPACING[padding] },
    style,
  ];

  if (gradient) {
    return (
      <LinearGradient
        colors={COLORS.gradientPrimary}
        style={[styles.container, style]}
        {...props}
      >
        <View style={{ padding: SPACING[padding] }}>{children}</View>
      </LinearGradient>
    );
  }

  return (
    <View style={containerStyle} {...props}>
      {children}
    </View>
  );
};

// Divider Component
interface DividerProps extends ViewProps {
  color?: string;
  thickness?: number;
  orientation?: "horizontal" | "vertical";
  spacing?: keyof typeof SPACING;
}

export const Divider: React.FC<DividerProps> = ({
  color = COLORS.border,
  thickness = 1,
  orientation = "horizontal",
  spacing = "md",
  style,
  ...props
}) => {
  const dividerStyle: ViewStyle =
    orientation === "horizontal"
      ? {
          height: thickness,
          backgroundColor: color,
          marginVertical: SPACING[spacing],
        }
      : {
          width: thickness,
          backgroundColor: color,
          marginHorizontal: SPACING[spacing],
        };

  return <View style={[dividerStyle, style]} {...props} />;
};

// Icon Button Component
interface IconButtonProps extends TouchableOpacityProps {
  icon: keyof typeof Ionicons.glyphMap;
  size?: number;
  color?: string;
  backgroundColor?: string;
  variant?: "filled" | "outlined" | "ghost";
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  size = 24,
  color = COLORS.text,
  backgroundColor = "transparent",
  variant = "ghost",
  style,
  ...props
}) => {
  const buttonStyle = [
    styles.iconButton,
    variant === "filled"
      ? styles.iconButtonFilled
      : variant === "outlined"
      ? styles.iconButtonOutlined
      : styles.iconButtonGhost,
    { backgroundColor },
    style,
  ];

  return (
    <TouchableOpacity style={buttonStyle} {...props}>
      <Ionicons name={icon} size={size} color={color} />
    </TouchableOpacity>
  );
};

// Chip Component
interface ChipProps extends TouchableOpacityProps {
  label: string;
  selected?: boolean;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  onRemove?: () => void;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  leftIcon,
  onRemove,
  style,
  ...props
}) => {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.chipSelected, style]}
      {...props}
    >
      {leftIcon && (
        <Ionicons
          name={leftIcon}
          size={16}
          color={selected ? COLORS.text : COLORS.primary}
          style={styles.chipIconLeft}
        />
      )}
      <RNText style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </RNText>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.chipRemove}>
          <Ionicons
            name="close"
            size={16}
            color={selected ? COLORS.text : COLORS.primary}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Input Styles
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  input: {
    flex: 1,
    fontFamily: 'System',
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input_default: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  input_outlined: {
    backgroundColor: 'transparent',
    borderColor: COLORS.primary,
  },
  input_filled: {
    backgroundColor: COLORS.surface,
    borderColor: 'transparent',
  },
  input_small: {
    height: 36,
    fontSize: FONT_SIZES.sm,
    paddingVertical: SPACING.xs,
  },
  input_medium: {
    height: 44,
    fontSize: FONT_SIZES.md,
    paddingVertical: SPACING.sm,
  },
  input_large: {
    height: 52,
    fontSize: FONT_SIZES.lg,
    paddingVertical: SPACING.md,
  },
  inputLeftIcon: {
    position: 'absolute',
    left: SPACING.md,
    zIndex: 1,
  },
  inputRightIcon: {
    position: 'absolute',
    right: SPACING.md,
    zIndex: 1,
  },
  // Typography Styles
  heading: {
    lineHeight: 32,
    marginBottom: SPACING.sm,
  },
  subheading: {
    lineHeight: 24,
    marginBottom: SPACING.xs,
  },
  body: {
    lineHeight: 24,
  },
  caption: {
    lineHeight: 18,
  },

  // Button Styles
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BORDER_RADIUS.md,
    ...createShadow(2),
  },
  buttonSmall: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    minHeight: 32,
  },
  buttonMedium: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    minHeight: 44,
  },
  buttonLarge: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    minHeight: 52,
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
  },
  buttonSecondary: {
    backgroundColor: COLORS.secondary,
  },
  buttonOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  buttonGhost: {
    backgroundColor: "transparent",
  },
  buttonDisabled: {
    backgroundColor: COLORS.border,
    opacity: 0.5,
  },
  buttonText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semiBold,
    textAlign: "center",
  },
  buttonTextPrimary: {
    color: COLORS.text,
  },
  buttonTextSecondary: {
    color: COLORS.text,
  },
  buttonTextOutline: {
    color: COLORS.primary,
  },
  buttonTextGhost: {
    color: COLORS.primary,
  },
  buttonTextDisabled: {
    color: COLORS.textSecondary,
  },
  buttonIconLeft: {
    marginRight: SPACING.xs,
  },
  buttonIconRight: {
    marginLeft: SPACING.xs,
  },

  // Card Styles
  card: {
    borderRadius: BORDER_RADIUS.md,
  },
  cardDefault: {
    backgroundColor: COLORS.card,
  },
  cardElevated: {
    backgroundColor: COLORS.card,
    ...createShadow(4),
  },
  cardOutlined: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  // Container Styles
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Icon Button Styles
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BORDER_RADIUS.round,
  },
  iconButtonFilled: {
    backgroundColor: COLORS.primary,
  },
  iconButtonOutlined: {
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconButtonGhost: {
    backgroundColor: "transparent",
  },

  // Chip Styles
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.cardSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: FONT_WEIGHTS.medium,
    color: COLORS.primary,
  },
  chipTextSelected: {
    color: COLORS.text,
  },
  chipIconLeft: {
    marginRight: SPACING.xs / 2,
  },
  chipRemove: {
    marginLeft: SPACING.xs / 2,
    padding: 2,
  },
});