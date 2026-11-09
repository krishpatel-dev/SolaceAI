import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Colors, Gradients } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

interface GradientButtonProps {
  label: string;
  onPress: () => void;
  colors?: readonly string[];
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'soft';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export function GradientButton({
  label,
  onPress,
  colors = Gradients.coral,
  style,
  textStyle,
  disabled = false,
  loading = false,
  variant = 'primary',
  size = 'md',
  icon,
}: GradientButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, { damping: 15 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const heights = { sm: 44, md: 54, lg: 60 };
  const fontSizes = { sm: FontSize.sm, md: FontSize.base, lg: FontSize.md };

  if (variant === 'ghost') {
    return (
      <Animated.View style={[animatedStyle, style]}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          style={[styles.ghostButton, { height: heights[size] }]}
          activeOpacity={0.7}
        >
          {icon}
          <Text style={[styles.ghostText, { fontSize: fontSizes[size] }, textStyle]}>
            {label}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  if (variant === 'soft') {
    return (
      <Animated.View style={[animatedStyle, style]}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={disabled || loading}
          style={[styles.softButton, { height: heights[size] }]}
          activeOpacity={0.7}
        >
          {icon}
          <Text style={[styles.softText, { fontSize: fontSizes[size] }, textStyle]}>
            {label}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[animatedStyle, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={
            (disabled ? ['#E5E7EB', '#D1D5DB'] : colors) as unknown as [string, string, ...string[]]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.button, { height: heights[size] }]}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} size="small" />
          ) : (
            <>
              {icon}
              <Text
                style={[
                  styles.text,
                  { fontSize: fontSizes[size] },
                  disabled && { color: '#9CA3AF' },
                  textStyle,
                ]}
              >
                {label}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: Layout.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 24,
    shadowColor: '#FF7243',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 4,
  },
  text: {
    color: Colors.white,
    fontFamily: FontFamily.bold,
    letterSpacing: 0.3,
  },
  ghostButton: {
    borderRadius: Layout.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
  },
  ghostText: {
    color: Colors.textPrimary,
    fontFamily: FontFamily.bold,
  },
  softButton: {
    borderRadius: Layout.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    backgroundColor: Colors.cardPeach,
    paddingHorizontal: 24,
  },
  softText: {
    color: Colors.coral,
    fontFamily: FontFamily.bold,
  },
});
