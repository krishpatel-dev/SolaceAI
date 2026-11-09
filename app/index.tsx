import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { Colors, Gradients } from '../constants/Colors';
import { FontFamily, FontSize } from '../constants/Typography';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

const { width, height } = Dimensions.get('window');

// Warm joyful sparkles for background
const SPARKLES = Array.from({ length: 20 }).map((_, i) => ({
  id: i,
  top: (i * 41) % height,
  left: (i * 49) % width,
  size: (i % 3) + 2,
  opacity: 0.25 + (i % 4) * 0.15,
}));

export default function SplashScreen() {
  const orbScale = useSharedValue(0.2);
  const orbOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(20);
  const taglineOpacity = useSharedValue(0);
  const taglineY = useSharedValue(12);
  const glowScale = useSharedValue(0.5);
  const glowOpacity = useSharedValue(0);

  const checkNavigation = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('solace_user_profile');
      const onboarded = await AsyncStorage.getItem('solace_onboarded');

      if (storedUser) {
        useAuthStore.getState().setUser(JSON.parse(storedUser));
        router.replace('/(tabs)');
        return;
      }

      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.auth.getSession();
          if (data?.session) {
            router.replace('/(tabs)');
            return;
          }
        } catch {
          // Ignore session fetch error if offline
        }
      }

      if (onboarded === 'true') {
        router.replace('/(auth)/login');
      } else {
        router.replace('/(auth)/onboarding');
      }
    } catch {
      router.replace('/(auth)/onboarding');
    }
  };

  useEffect(() => {
    orbScale.value = withSpring(1, { damping: 11, stiffness: 85 });
    orbOpacity.value = withTiming(1, { duration: 650 });

    glowScale.value = withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) });
    glowOpacity.value = withSequence(
      withTiming(0.7, { duration: 800 }),
      withTiming(0.4, { duration: 500 })
    );

    titleOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    titleY.value = withDelay(400, withSpring(0, { damping: 14 }));

    taglineOpacity.value = withDelay(700, withTiming(1, { duration: 600 }));
    taglineY.value = withDelay(700, withSpring(0, { damping: 14 }));

    const timer = setTimeout(() => {
      checkNavigation();
    }, 1900);

    return () => clearTimeout(timer);
  }, []);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: orbScale.value }],
    opacity: orbOpacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
    opacity: glowOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={checkNavigation}
      style={{ flex: 1 }}
    >
      <LinearGradient
        colors={Gradients.splash as unknown as [string, string, ...string[]]}
        style={styles.container}
      >
        {/* Ambient sparkles */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          {SPARKLES.map((sparkle) => (
            <View
              key={sparkle.id}
              style={[
                styles.sparkle,
                {
                  top: sparkle.top,
                  left: sparkle.left,
                  width: sparkle.size,
                  height: sparkle.size,
                  opacity: sparkle.opacity,
                },
              ]}
            />
          ))}
        </View>

        {/* Warm sunrise halo rings */}
        <Animated.View style={[styles.glowRingOuter, glowStyle]} />
        <Animated.View style={[styles.glowRing, glowStyle]} />

        {/* Joyful Clara Mascot */}
        <Animated.View style={[styles.orbContainer, orbStyle]}>
          <LinearGradient
            colors={['#FFE494', '#FF9F68', '#FF6B8B', '#B76BFF']}
            start={{ x: 0.1, y: 0.05 }}
            end={{ x: 0.9, y: 0.95 }}
            style={styles.orb}
          >
            <View style={styles.orbShine} />
            {/* Cute eyes */}
            <View style={styles.face}>
              <View style={styles.eye} />
              <View style={[styles.eye, { marginLeft: 16 }]} />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Brand Name */}
        <Animated.View style={[styles.textContainer, titleStyle]}>
          <Text style={styles.title}>Solace</Text>
        </Animated.View>

        {/* Tagline */}
        <Animated.View style={[styles.taglineContainer, taglineStyle]}>
          <Text style={styles.tagline}>Your AI Wellness Companion</Text>
          <View style={styles.taglineDot} />
        </Animated.View>

        <Text style={styles.tapToContinue}>Tap anywhere to continue</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: {
    position: 'absolute',
    borderRadius: 8,
    backgroundColor: '#FFB84D',
  },
  glowRing: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(255, 140, 102, 0.15)',
  },
  glowRingOuter: {
    position: 'absolute',
    width: 330,
    height: 330,
    borderRadius: 165,
    backgroundColor: 'rgba(255, 184, 77, 0.08)',
  },
  orbContainer: {
    width: 104,
    height: 104,
    borderRadius: 52,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#FF7243',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  orb: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbShine: {
    position: 'absolute',
    top: '12%',
    left: '16%',
    width: '32%',
    height: '24%',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 16,
  },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  eye: {
    width: 7,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#382218',
  },
  textContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 44,
    fontFamily: FontFamily.extraBold,
    color: '#1E1B2E',
    textAlign: 'center',
    includeFontPadding: false,
    paddingHorizontal: 12,
  },
  taglineContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 6,
  },
  tagline: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.medium,
    color: '#645E7A',
    textAlign: 'center',
  },
  taglineDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#FF7243',
    marginTop: 12,
  },
  tapToContinue: {
    position: 'absolute',
    bottom: 36,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: '#A8A29E',
  },
});
