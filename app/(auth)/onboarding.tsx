import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { router } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { AnimatedOrb, OrbState } from '../../components/ui/AnimatedOrb';
import { GradientButton } from '../../components/ui/GradientButton';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  badge: string;
  badgeColor: string;
  badgeBg: string;
  title: string;
  subtitle: string;
  cardBg: string;
  cardBorder: string;
  orbState: OrbState;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    badge: 'MEET YOUR COMPANION',
    badgeColor: '#EA580C',
    badgeBg: '#FFEDD5',
    title: 'Meet Clara,\nYour Wellness Friend',
    subtitle:
      'A deeply empathetic AI companion who listens with warmth, celebrates your wins, and guides you to everyday calm.',
    cardBg: '#FFF7ED',
    cardBorder: '#FED7AA',
    orbState: 'happy',
  },
  {
    id: '2',
    badge: 'EMOTIONAL INSIGHTS',
    badgeColor: '#059669',
    badgeBg: '#D1FAE5',
    title: 'Check In &\nUnderstand Emotions',
    subtitle:
      'Track your emotional weather day-by-day. Unpack triggers, notice patterns, and receive intelligent daily self-care recommendations.',
    cardBg: '#F0FDF4',
    cardBorder: '#DCFCE7',
    orbState: 'listening',
  },
  {
    id: '3',
    badge: 'MINDFUL HABITS',
    badgeColor: '#7C3AED',
    badgeBg: '#EDE9FE',
    title: 'Breathe, Reset &\nThrive Every Day',
    subtitle:
      'Interactive breathing sessions, 2-minute somatic grounding, and daily affirmations designed to make you smile.',
    cardBg: '#F5F3FF',
    cardBorder: '#DDD6FE',
    orbState: 'breathing',
  },
];

export default function OnboardingScreen() {
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    scrollX.value = offsetX;
    const idx = Math.round(offsetX / width);
    if (idx !== activeIndex && idx >= 0 && idx < SLIDES.length) {
      setActiveIndex(idx);
    }
  };

  const finishOnboarding = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await AsyncStorage.setItem('solace_onboarded', 'true');
    router.replace('/(auth)/login');
  };

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      finishOnboarding();
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Top bar with Skip button */}
        <View style={styles.topBar}>
          <Text style={styles.brandTitle}>Solace AI</Text>
          {activeIndex < SLIDES.length - 1 ? (
            <TouchableOpacity onPress={finishOnboarding} style={styles.skipBtn} activeOpacity={0.7}>
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 44 }} />
          )}
        </View>

        {/* Carousel */}
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <SlideItem item={item} index={index} scrollX={scrollX} />
          )}
        />

        {/* Bottom controls */}
        <View style={styles.bottomSection}>
          {/* Pagination Indicators */}
          <View style={styles.pagination}>
            {SLIDES.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === activeIndex ? styles.activeDot : styles.inactiveDot,
                ]}
              />
            ))}
          </View>

          {/* Action Button */}
          <GradientButton
            label={activeIndex === SLIDES.length - 1 ? "Let's Begin ✨" : 'Continue'}
            onPress={handleNext}
            colors={['#FF7243', '#FF5E62']}
            size="lg"
            style={styles.actionBtn}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

function SlideItem({
  item,
  index,
  scrollX,
}: {
  item: OnboardingSlide;
  index: number;
  scrollX: SharedValue<number>;
}) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [20, 0, 20], Extrapolation.CLAMP);
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  return (
    <View style={styles.slide}>
      {/* Visual Container Card */}
      <View
        style={[
          styles.visualCard,
          { backgroundColor: item.cardBg, borderColor: item.cardBorder },
        ]}
      >
        <AnimatedOrb size={96} state={item.orbState} />
      </View>

      <Animated.View style={[styles.textContainer, animatedStyle]}>
        <View style={[styles.badge, { backgroundColor: item.badgeBg }]}>
          <Text style={[styles.badgeText, { color: item.badgeColor }]}>{item.badge}</Text>
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 8,
  },
  brandTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  skipText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.textMuted,
  },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  visualCard: {
    width: width - 64,
    height: 220,
    borderRadius: Layout.radius['2xl'],
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: Layout.radius.full,
    marginBottom: 14,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
    letterSpacing: 1,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: FontSize['3xl'] * 1.25,
    marginBottom: 14,
  },
  subtitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: FontSize.base * 1.55,
  },
  bottomSection: {
    paddingHorizontal: 28,
    paddingBottom: 24,
    gap: 20,
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    width: 28,
    backgroundColor: '#FF7243',
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#E5E7EB',
  },
  actionBtn: {
    width: '100%',
  },
});
