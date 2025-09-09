import React from "react";
import { View, StyleSheet } from "react-native";
import { Text, Heading } from "../StyledComponents";
import { COLORS, SPACING } from "../../styles/theme";

const StepHeader: React.FC<{
  title: string;
  subtitle?: string;
  step?: number;
  total?: number;
}> = ({ title, subtitle, step, total }) => {
  return (
    <View style={styles.wrap}>
      {typeof step === "number" && typeof total === "number" && (
        <Text
          size="sm"
          color={COLORS.textTertiary}
        >{`Step ${step} of ${total}`}</Text>
      )}
      <Heading>{title}</Heading>
      {subtitle && <Text color={COLORS.textSecondary}>{subtitle}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { padding: SPACING.lg, paddingBottom: SPACING.md },
});

export default StepHeader;
