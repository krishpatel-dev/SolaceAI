import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors';
import { FontFamily, FontSize } from '../constants/Typography';
import { Layout } from '../constants/Layout';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

import { useAuthStore } from '../store/authStore';

const TOTAL_SECONDS = 120; // 2 minutes

interface ResetStep {
  startSec: number;
  endSec: number;
  title: string;
  badge: string;
  instruction: string;
  emoji: string;
  bgGradient: [string, string];
  accentColor: string;
}

const RESET_STEPS: ResetStep[] = [
  {
    startSec: 0,
    endSec: 25,
    title: 'Physiological Sigh',
    badge: 'STEP 1 OF 5 • BREATH',
    instruction:
      'Inhale deeply through your nose... then take one more quick sip of air... now release a long, slow sigh out your mouth.',
    emoji: '🌬️',
    bgGradient: ['#E0F2FE', '#BAE6FD'],
    accentColor: '#0284C7',
  },
  {
    startSec: 25,
    endSec: 50,
    title: 'Drop the Tension',
    badge: 'STEP 2 OF 5 • BODY',
    instruction:
      'Drop your shoulders down and away from your ears. Unclench your jaw, soften your tongue, and let your hands rest gently.',
    emoji: '💆',
    bgGradient: ['#F3E8FF', '#E9D5FF'],
    accentColor: '#7C3AED',
  },
  {
    startSec: 50,
    endSec: 75,
    title: 'Sensory Grounding',
    badge: 'STEP 3 OF 5 • AWARENESS',
    instruction:
      'Feel the floor beneath your feet or the chair supporting you. Notice 2 soothing sounds around you right now.',
    emoji: '🌿',
    bgGradient: ['#ECFDF5', '#A7F3D0'],
    accentColor: '#059669',
  },
  {
    startSec: 75,
    endSec: 100,
    title: 'Heart Connection',
    badge: 'STEP 4 OF 5 • KINDNESS',
    instruction:
      'Place one hand over your chest. Send warmth to yourself: "In this moment, I am safe, I am doing my best, and that is enough."',
    emoji: '💛',
    bgGradient: ['#FEF3C7', '#FDE68A'],
    accentColor: '#D97706',
  },
  {
    startSec: 100,
    endSec: 120,
    title: 'Anchored & Reset',
    badge: 'STEP 5 OF 5 • COMPLETION',
    instruction:
      'Open your eyes gently when you are ready. Take this quiet stillness and carry it into the rest of your day.',
    emoji: '✨',
    bgGradient: ['#FFE4E6', '#FECDD3'],
    accentColor: '#E11D48',
  },
];

export default function ResetScreen() {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isActive, setIsActive] = useState(false); // Does NOT autostart! Waits for user click
  const [hasStarted, setHasStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const scale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.3);
  const timerRef = useRef<any>(null);

  // Determine current active step
  const currentStep =
    RESET_STEPS.find(
      (s) => secondsElapsed >= s.startSec && secondsElapsed < s.endSec
    ) ?? RESET_STEPS[RESET_STEPS.length - 1];

  useEffect(() => {
    // Gentle ambient pulse animation
    scale.value = withRepeat(
      withSequence(
        withTiming(1.06, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.96, { duration: 3000, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      true
    );
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.6, { duration: 3000 }),
        withTiming(0.25, { duration: 3000 })
      ),
      -1,
      true
    );

    return () => {
      cancelAnimation(scale);
      cancelAnimation(pulseOpacity);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Timer logic
  useEffect(() => {
    if (isActive && !isFinished) {
      timerRef.current = setInterval(() => {
        setSecondsElapsed((prev) => {
          const next = prev + 1;
          // Step boundary haptic cues
          if ([25, 50, 75, 100].includes(next)) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          }
          if (next >= TOTAL_SECONDS) {
            clearInterval(timerRef.current);
            setIsFinished(true);
            setIsActive(false);
            useAuthStore.getState().recordActivity();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            return TOTAL_SECONDS;
          }
          return next;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isFinished]);

  const handleStart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setHasStarted(true);
    setIsActive(true);
    useAuthStore.getState().recordActivity();
  };

  const togglePause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (!hasStarted) {
      handleStart();
      return;
    }
    setIsActive(!isActive);
  };

  const restart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSecondsElapsed(0);
    setIsFinished(false);
    setIsActive(false);
    setHasStarted(false);
  };

  const remaining = TOTAL_SECONDS - secondsElapsed;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const progressPercent = Math.min(100, (secondsElapsed / TOTAL_SECONDS) * 100);

  const animatedCircleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
    transform: [{ scale: scale.value * 1.3 }],
  }));

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.topTitleBox}>
            <Text style={styles.topTitle}>2-Minute Calming Reset</Text>
            <Text style={styles.topSub}>Somatic release & grounding</Text>
          </View>
          <TouchableOpacity onPress={restart} style={styles.restartBtn} activeOpacity={0.7}>
            <Ionicons name="refresh" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Progress bar line */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              { width: `${progressPercent}%`, backgroundColor: currentStep.accentColor },
            ]}
          />
        </View>

        {/* Step Badge */}
        <View style={styles.badgeContainer}>
          <View
            style={[
              styles.stepBadge,
              { backgroundColor: currentStep.bgGradient[0], borderColor: currentStep.bgGradient[1] },
            ]}
          >
            <Text style={[styles.stepBadgeText, { color: currentStep.accentColor }]}>
              {hasStarted ? currentStep.badge : 'GUIDED SOMATIC RESET • 2 MIN'}
            </Text>
          </View>
        </View>

        {/* Visual Arena / Animated Calming Orb */}
        <View style={styles.arena}>
          <Animated.View
            style={[
              styles.pulseRing,
              animatedGlowStyle,
              { backgroundColor: currentStep.bgGradient[0] },
            ]}
          />
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={togglePause}
            style={styles.circleTouchable}
          >
            <Animated.View style={[styles.circleWrapper, animatedCircleStyle]}>
              <LinearGradient
                colors={currentStep.bgGradient}
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 0.9, y: 0.9 }}
                style={styles.circleGradient}
              >
                {!hasStarted ? (
                  <View style={styles.playCenterBox}>
                    <View style={[styles.playIconCircle, { backgroundColor: currentStep.accentColor }]}>
                      <Ionicons name="play" size={28} color={Colors.white} style={{ marginLeft: 3 }} />
                    </View>
                    <Text style={[styles.countdownText, { color: currentStep.accentColor, marginTop: 8 }]}>
                      2:00
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.emojiDisplay}>{currentStep.emoji}</Text>
                    <Text style={[styles.countdownText, { color: currentStep.accentColor }]}>
                      {timeFormatted}
                    </Text>
                  </>
                )}
              </LinearGradient>
            </Animated.View>
          </TouchableOpacity>
        </View>

        {/* Step Guidance Text Card */}
        <View style={styles.cardWrapper}>
          <View style={styles.instructionCard}>
            <Text style={styles.instructionTitle}>
              {hasStarted ? currentStep.title : 'Ready to Reset?'}
            </Text>
            <Text style={styles.instructionBody}>
              {hasStarted
                ? currentStep.instruction
                : 'Find a comfortable position and relax your shoulders. Tap Start whenever you are ready to begin.'}
            </Text>
          </View>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomBar}>
          {isFinished ? (
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.actionBtn, { backgroundColor: Colors.coral }]}
              activeOpacity={0.85}
            >
              <Ionicons name="checkmark-circle" size={22} color={Colors.white} />
              <Text style={styles.actionBtnText}>I Feel Calmer ✨ Return Home</Text>
            </TouchableOpacity>
          ) : !hasStarted ? (
            <TouchableOpacity
              onPress={handleStart}
              style={[styles.actionBtn, { backgroundColor: Colors.coral }]}
              activeOpacity={0.85}
            >
              <Ionicons name="play" size={22} color={Colors.white} />
              <Text style={styles.actionBtnText}>Start 2-Min Reset</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={togglePause}
              style={[styles.actionBtn, { backgroundColor: currentStep.accentColor }]}
              activeOpacity={0.85}
            >
              <Ionicons
                name={isActive ? 'pause' : 'play'}
                size={22}
                color={Colors.white}
              />
              <Text style={styles.actionBtnText}>
                {isActive ? 'Pause Reset' : 'Resume Reset'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  restartBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  topTitleBox: {
    alignItems: 'center',
  },
  topTitle: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  topSub: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: 2,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    marginHorizontal: 24,
    borderRadius: 2,
    marginVertical: 10,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  badgeContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  stepBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    borderWidth: 1,
  },
  stepBadgeText: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
    letterSpacing: 0.8,
  },
  arena: {
    alignItems: 'center',
    justifyContent: 'center',
    height: width * 0.65,
    marginVertical: 16,
  },
  circleTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: (width * 0.55) / 2,
  },
  circleWrapper: {
    width: width * 0.48,
    height: width * 0.48,
    borderRadius: (width * 0.48) / 2,
    overflow: 'hidden',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  circleGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  playCenterBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  emojiDisplay: {
    fontSize: 44,
    marginBottom: 6,
  },
  countdownText: {
    fontSize: 32,
    fontFamily: FontFamily.extraBold,
  },
  cardWrapper: {
    paddingHorizontal: 24,
    flex: 1,
    justifyContent: 'center',
  },
  instructionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Layout.radius['2xl'],
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    alignItems: 'center',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 4,
  },
  instructionTitle: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  instructionBody: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  bottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    height: 56,
    borderRadius: Layout.radius.full,
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 4,
  },
  actionBtnText: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.white,
  },
});
