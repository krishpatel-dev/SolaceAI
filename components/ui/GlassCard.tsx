import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Colors, Gradients } from '../../constants/Colors';
import { Layout } from '../../constants/Layout';
import { LinearGradient } from 'expo-linear-gradient';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  gradient?: boolean;
  gradientColors?: readonly string[];
  borderColor?: string;
  backgroundColor?: string;
  padding?: number;
}

export function GlassCard({
  children,
  style,
  gradient = false,
  gradientColors = Gradients.card,
  borderColor = Colors.border,
  backgroundColor = Colors.surface,
  padding = Layout.spacing.base,
}: GlassCardProps) {
  return (
    <View style={[styles.container, { borderColor, backgroundColor }, style]}>
      {gradient ? (
        <LinearGradient
          colors={gradientColors as unknown as [string, string, ...string[]]}
          style={[styles.gradient, { padding }]}
        >
          {children}
        </LinearGradient>
      ) : (
        <View style={[styles.inner, { padding }]}>{children}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: Layout.radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    ...Layout.shadow.sm,
  },
  gradient: {
    width: '100%',
  },
  inner: {
    width: '100%',
  },
});
