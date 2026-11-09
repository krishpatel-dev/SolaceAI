import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { GlassCard } from '../../components/ui/GlassCard';
import { BREATHING_PATTERNS } from '../../lib/breathing';
import { BreathingPattern } from '../../types';
import { useAuthStore } from '../../store/authStore';
import * as Haptics from 'expo-haptics';

type BreathPhase = 'idle' | 'inhale' | 'hold1' | 'exhale' | 'hold2' | 'finished';

export default function BreatheScreen() {
  const insets = useSafeAreaInsets();
  const [selectedPattern, setSelectedPattern] = useState<BreathingPattern>(
    BREATHING_PATTERNS[0]
  );
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<BreathPhase>('idle');
  const [currentCycle, setCurrentCycle] = useState(1);
  const [countdown, setCountdown] = useState(0);

  const scale = useSharedValue(0.7);
  const glowOpacity = useSharedValue(0.2);

  const timerRef = useRef<any>(null);
  const phaseTimerRef = useRef<any>(null);

  // Stop animations & timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    };
  }, []);

  const getPhaseInstruction = () => {
    switch (phase) {
      case 'inhale':
        return { title: 'Breathe In', sub: 'Fill your lungs slowly and gently' };
      case 'hold1':
        return { title: 'Hold Breath', sub: 'Rest in the fullness of your breath' };
      case 'exhale':
        return { title: 'Breathe Out', sub: 'Let go of tension and worries' };
      case 'hold2':
        return { title: 'Rest Empty', sub: 'Wait in quiet stillness' };
      case 'finished':
        return { title: 'Beautifully Done ✨', sub: 'You have brought peace to your body' };
      default:
        return { title: 'Ready to Unwind', sub: 'Press start whenever you are ready' };
    }
  };

  const startBreathingCycle = (cycle: number) => {
    if (cycle > selectedPattern.cycles) {
      setPhase('finished');
      setIsActive(false);
      useAuthStore.getState().recordActivity();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }

    if (cycle === 1) {
      useAuthStore.getState().recordActivity();
    }

    setCurrentCycle(cycle);

    // 1. INHALE
    setPhase('inhale');
    setCountdown(selectedPattern.inhale);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    scale.value = withTiming(1.3, {
      duration: selectedPattern.inhale * 1000,
      easing: Easing.inOut(Easing.cubic),
    });
    glowOpacity.value = withTiming(0.8, {
      duration: selectedPattern.inhale * 1000,
    });

    phaseTimerRef.current = setTimeout(() => {
      // 2. HOLD 1
      if (selectedPattern.hold1 > 0) {
        setPhase('hold1');
        setCountdown(selectedPattern.hold1);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

        phaseTimerRef.current = setTimeout(() => {
          runExhale(cycle);
        }, selectedPattern.hold1 * 1000);
      } else {
        runExhale(cycle);
      }
    }, selectedPattern.inhale * 1000);
  };

  const runExhale = (cycle: number) => {
    // 3. EXHALE
    setPhase('exhale');
    setCountdown(selectedPattern.exhale);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});

    scale.value = withTiming(0.7, {
      duration: selectedPattern.exhale * 1000,
      easing: Easing.inOut(Easing.cubic),
    });
    glowOpacity.value = withTiming(0.2, {
      duration: selectedPattern.exhale * 1000,
    });

    phaseTimerRef.current = setTimeout(() => {
      // 4. HOLD 2
      if (selectedPattern.hold2 > 0) {
        setPhase('hold2');
        setCountdown(selectedPattern.hold2);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

        phaseTimerRef.current = setTimeout(() => {
          startBreathingCycle(cycle + 1);
        }, selectedPattern.hold2 * 1000);
      } else {
        startBreathingCycle(cycle + 1);
      }
    }, selectedPattern.exhale * 1000);
  };

  // Countdown clock tick
  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setCountdown((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, phase]);

  const toggleExercise = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    if (isActive) {
      // Pause / Stop
      setIsActive(false);
      setPhase('idle');
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      cancelAnimation(scale);
      cancelAnimation(glowOpacity);
      scale.value = withTiming(0.7, { duration: 500 });
      glowOpacity.value = withTiming(0.2, { duration: 500 });
    } else {
      // Start
      setIsActive(true);
      startBreathingCycle(1);
    }
  };

  const selectPattern = (pattern: BreathingPattern) => {
    if (isActive) {
      setIsActive(false);
      setPhase('idle');
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    }
    setSelectedPattern(pattern);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const animatedOrbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedGlowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: scale.value * 1.35 }],
  }));

  const instruction = getPhaseInstruction();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 85 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Title */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Mindful Breath</Text>
            <Text style={styles.headerSubtitle}>
              Calm your nervous system in just 2 minutes
            </Text>
          </View>

          {/* Technique Selector Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.patternsRow}
          >
            {BREATHING_PATTERNS.map((p) => {
              const isSelected = p.id === selectedPattern.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => selectPattern(p)}
                  activeOpacity={0.8}
                  style={[
                    styles.patternPill,
                    isSelected && styles.patternPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.patternPillText,
                      isSelected && styles.patternPillTextActive,
                    ]}
                  >
                    {p.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Central Breathing Circle Arena */}
          <View style={styles.arena}>
            {/* Outer pulsating glow */}
            <Animated.View
              style={[
                styles.breathingGlow,
                animatedGlowStyle,
                { backgroundColor: selectedPattern.color[0] },
              ]}
            />

            {/* Inner pulsating circle */}
            <Animated.View style={[styles.breathingCircle, animatedOrbStyle]}>
              <LinearGradient
                colors={
                  selectedPattern.color as unknown as [string, string, ...string[]]
                }
                start={{ x: 0.1, y: 0.1 }}
                end={{ x: 0.9, y: 0.9 }}
                style={styles.circleGradient}
              >
                {isActive && (
                  <Text style={styles.countdownNumber}>{countdown}</Text>
                )}
                {!isActive && phase !== 'finished' && (
                  <Ionicons name="play" size={36} color={Colors.white} />
                )}
                {phase === 'finished' && (
                  <Ionicons name="checkmark" size={42} color={Colors.white} />
                )}
              </LinearGradient>
            </Animated.View>
          </View>

          {/* Phase Guidance Text */}
          <View style={styles.guidanceBox}>
            <Text style={styles.guidanceTitle}>{instruction.title}</Text>
            <Text style={styles.guidanceSub}>{instruction.sub}</Text>
            {isActive && (
              <View style={styles.cycleBadge}>
                <Text style={styles.cycleText}>
                  Cycle {currentCycle} of {selectedPattern.cycles}
                </Text>
              </View>
            )}
          </View>

          {/* Primary Action Button */}
          <TouchableOpacity
            onPress={toggleExercise}
            activeOpacity={0.85}
            style={styles.actionBtnWrapper}
          >
            <LinearGradient
              colors={
                isActive
                  ? ['#F43F5E', '#E11D48']
                  : ['#FF7243', '#FF5E62']
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.actionBtn}
            >
              <Ionicons
                name={isActive ? 'stop' : 'play'}
                size={20}
                color={Colors.white}
              />
              <Text style={styles.actionBtnText}>
                {isActive ? 'Pause Exercise' : 'Start Session'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Technique Description Card */}
          <GlassCard style={styles.infoCard} padding={18}>
            <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                <Ionicons name="information" size={20} color={Colors.coral} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>{selectedPattern.name}</Text>
                <Text style={styles.infoDesc}>{selectedPattern.description}</Text>
              </View>
            </View>

            <View style={styles.timingPillsRow}>
              <View style={styles.timingPill}>
                <Text style={styles.timingPillVal}>{selectedPattern.inhale}s</Text>
                <Text style={styles.timingPillLabel}>Inhale</Text>
              </View>
              {selectedPattern.hold1 > 0 && (
                <View style={styles.timingPill}>
                  <Text style={styles.timingPillVal}>{selectedPattern.hold1}s</Text>
                  <Text style={styles.timingPillLabel}>Hold</Text>
                </View>
              )}
              <View style={styles.timingPill}>
                <Text style={styles.timingPillVal}>{selectedPattern.exhale}s</Text>
                <Text style={styles.timingPillLabel}>Exhale</Text>
              </View>
              {selectedPattern.hold2 > 0 && (
                <View style={styles.timingPill}>
                  <Text style={styles.timingPillVal}>{selectedPattern.hold2}s</Text>
                  <Text style={styles.timingPillLabel}>Rest</Text>
                </View>
              )}
            </View>
          </GlassCard>
        </ScrollView>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: FontSize['2xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  patternsRow: {
    paddingHorizontal: 4,
    gap: 8,
    marginBottom: 20,
  },
  patternPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Layout.radius.full,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  patternPillActive: {
    backgroundColor: '#FFF2EB',
    borderColor: '#FF7243',
  },
  patternPillText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  patternPillTextActive: {
    color: '#FF7243',
    fontFamily: FontFamily.bold,
  },
  arena: {
    width: 250,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 14,
  },
  breathingGlow: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    opacity: 0.2,
  },
  breathingCircle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    overflow: 'hidden',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 6,
  },
  circleGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownNumber: {
    fontSize: 56,
    fontFamily: FontFamily.bold,
    color: Colors.white,
  },
  guidanceBox: {
    alignItems: 'center',
    marginBottom: 20,
    minHeight: 70,
  },
  guidanceTitle: {
    fontSize: FontSize['2xl'],
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  guidanceSub: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  cycleBadge: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#FFF2EB',
    borderWidth: 1,
    borderColor: 'rgba(255, 114, 67, 0.25)',
  },
  cycleText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: '#FF7243',
  },
  actionBtnWrapper: {
    width: '100%',
    marginBottom: 20,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 54,
    borderRadius: Layout.radius.full,
    shadowColor: '#FF7243',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 3,
  },
  actionBtnText: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.white,
  },
  infoCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  infoIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFF2EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  infoDesc: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  timingPillsRow: {
    flexDirection: 'row',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
    paddingTop: 12,
  },
  timingPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F9F7F2',
  },
  timingPillVal: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  timingPillLabel: {
    fontSize: 10,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: 2,
  },
});
