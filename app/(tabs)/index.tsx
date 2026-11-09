import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Keyboard,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { AnimatedOrb, OrbState } from '../../components/ui/AnimatedOrb';
import { MoodSelector } from '../../components/ui/MoodSelector';
import { useAuthStore } from '../../store/authStore';
import { useMoodStore } from '../../store/moodStore';
import { getTodaysAffirmation } from '../../lib/affirmations';
import { MoodLevel } from '../../types';
import * as Haptics from 'expo-haptics';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const { todaysMood, setTodaysMood, addMoodEntry } = useMoodStore();
  const [affirmationLiked, setAffirmationLiked] = useState(false);
  const todayAffirmation = getTodaysAffirmation();
  const scrollRef = useRef<any>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    // Record daily visit and update streak
    useAuthStore.getState().recordActivity();

    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Dynamic greeting based on current hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return { text: 'Good morning', emoji: '☀️' };
    if (hour < 18) return { text: 'Good afternoon', emoji: '🌤️' };
    return { text: 'Good evening', emoji: '🌙' };
  };

  const greeting = getGreeting();
  const userName = user?.name ? user.name.split(' ')[0] : 'friend';

  // Clara companion mood reflection
  const getClaraMoodState = (): { state: OrbState; quote: string } => {
    switch (todaysMood) {
      case 1:
        return {
          state: 'breathing',
          quote: "I'm right beside you. Breathe softly — today is just one moment.",
        };
      case 2:
        return {
          state: 'listening',
          quote: "It's completely okay to feel low. I'm here whenever you want to talk.",
        };
      case 3:
        return {
          state: 'idle',
          quote: 'Steadiness is peace. Let us take today one mindful step at a time.',
        };
      case 4:
        return {
          state: 'happy',
          quote: 'Lovely to see your light shining today! How can we nourish it?',
        };
      case 5:
        return {
          state: 'happy',
          quote: 'What a beautiful energy! Hold onto this feeling of joy and warmth ✨',
        };
      default:
        return {
          state: 'idle',
          quote: 'How is your heart feeling today? Take a moment to check in with me.',
        };
    }
  };

  const claraState = getClaraMoodState();

  const handleMoodSelect = (mood: MoodLevel, note?: string) => {
    setTodaysMood(mood);
    addMoodEntry({
      id: `mood-${Date.now()}`,
      userId: user?.id ?? 'guest',
      moodLevel: mood,
      note,
      createdAt: new Date().toISOString(),
    });
    useAuthStore.getState().recordActivity();
  };

  const handleShareAffirmation = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await Share.share({
        message: `"${todayAffirmation}" — My daily solace via Solace AI ✨`,
      });
    } catch {
      // Ignored
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                keyboardHeight > 0
                  ? keyboardHeight + 80
                  : Math.max(insets.bottom, 16) + 96,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Top Bar Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greetingSub}>
                {greeting.text} {greeting.emoji}
              </Text>
              <Text style={styles.greetingTitle}>{userName}</Text>
            </View>

            {/* Streak Counter Badge */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/profile')}
              style={styles.streakBadge}
            >
              <Ionicons name="flame" size={18} color="#EA580C" />
              <Text style={styles.streakText}>{Math.max(user?.streakDays ?? 1, 1)}d</Text>
            </TouchableOpacity>
          </View>

          {/* Clara Companion Hero Card (Warm Peach Pastel) */}
          <View style={styles.heroCard}>
            <View style={styles.heroRow}>
              <View style={styles.heroTextCol}>
                <View style={styles.claraTag}>
                  <View style={styles.claraOnlineDot} />
                  <Text style={styles.claraTagText}>CLARA • COMPANION</Text>
                </View>
                <Text style={styles.claraQuote}>"{claraState.quote}"</Text>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => router.push('/(tabs)/chat')}
                  style={styles.chatActionBtn}
                >
                  <Text style={styles.chatActionText}>Talk with Clara</Text>
                  <Ionicons name="arrow-forward" size={14} color={Colors.white} />
                </TouchableOpacity>
              </View>

              {/* Interactive Orb Mascot */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push('/(tabs)/chat')}
                style={styles.heroOrbCol}
              >
                <AnimatedOrb size={82} state={claraState.state} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Daily Mood Check-in Card */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily Mood Check-in</Text>
            {todaysMood && <Text style={styles.checkedInBadge}>✓ Logged today</Text>}
          </View>

          <View style={styles.whiteCard}>
            <MoodSelector
              selectedMood={todaysMood}
              onSelectMood={handleMoodSelect}
              showNoteInput={true}
              onFocus={() => {
                setTimeout(() => {
                  scrollRef.current?.scrollTo({ y: 220, animated: true });
                }, 100);
              }}
            />
          </View>

          {/* Quick Solace Actions Grid */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Solace</Text>
            <Text style={styles.sectionSub}>Mindful moments</Text>
          </View>

          <View style={styles.quickActionsGrid}>
            {/* Action 1: Deep Breathing */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/breathe')}
              style={styles.actionTile}
            >
              <View style={[styles.tileCard, { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' }]}>
                <View style={[styles.tileIconCircle, { backgroundColor: '#BBF7D0' }]}>
                  <Ionicons name="flower" size={24} color="#059669" />
                </View>
                <Text style={styles.tileTitle}>Deep Breathing</Text>
                <Text style={styles.tileDesc}>Box & 4-7-8 rhythm</Text>
              </View>
            </TouchableOpacity>

            {/* Action 2: Heart to Heart */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/chat')}
              style={styles.actionTile}
            >
              <View style={[styles.tileCard, { backgroundColor: '#F5F3FF', borderColor: '#EDE9FE' }]}>
                <View style={[styles.tileIconCircle, { backgroundColor: '#DDD6FE' }]}>
                  <Ionicons name="chatbubble-ellipses" size={24} color="#7C3AED" />
                </View>
                <Text style={styles.tileTitle}>Heart to Heart</Text>
                <Text style={styles.tileDesc}>Unpack your thoughts</Text>
              </View>
            </TouchableOpacity>

            {/* Action 3: Reflect & Write */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/(tabs)/journal')}
              style={styles.actionTile}
            >
              <View style={[styles.tileCard, { backgroundColor: '#FFF7ED', borderColor: '#FFEDD5' }]}>
                <View style={[styles.tileIconCircle, { backgroundColor: '#FED7AA' }]}>
                  <Ionicons name="journal" size={24} color="#EA580C" />
                </View>
                <Text style={styles.tileTitle}>Reflect & Write</Text>
                <Text style={styles.tileDesc}>Gratitude log</Text>
              </View>
            </TouchableOpacity>

            {/* Action 4: 2-Min Reset (Dedicated Screen!) */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/reset')}
              style={styles.actionTile}
            >
              <View style={[styles.tileCard, { backgroundColor: '#F0F9FF', borderColor: '#E0F2FE' }]}>
                <View style={[styles.tileIconCircle, { backgroundColor: '#BAE6FD' }]}>
                  <Ionicons name="sparkles" size={24} color="#0284C7" />
                </View>
                <Text style={styles.tileTitle}>2-Min Reset</Text>
                <Text style={styles.tileDesc}>Somatic grounding</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Daily Affirmation Card (Soft Warm Buttercup) */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Affirmation</Text>
            <View style={styles.affirmationActions}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setAffirmationLiked(!affirmationLiked);
                }}
                style={styles.iconBtn}
              >
                <Ionicons
                  name={affirmationLiked ? 'heart' : 'heart-outline'}
                  size={22}
                  color={affirmationLiked ? '#E11D48' : Colors.textSecondary}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleShareAffirmation} style={styles.iconBtn}>
                <Ionicons name="share-outline" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.affirmationCard}>
            <View style={styles.affirmationHeader}>
              <View style={styles.quoteIconBadge}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color="#D97706" />
              </View>
              <View style={styles.categoryPill}>
                <Text style={styles.categoryPillText}>DAILY AFFIRMATION</Text>
              </View>
            </View>
            <Text style={styles.affirmationText}>{todayAffirmation}</Text>
          </View>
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
    paddingTop: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greetingSub: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  greetingTitle: {
    fontSize: FontSize['3xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Layout.radius.full,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  streakText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.bold,
    color: '#EA580C',
  },
  heroCard: {
    backgroundColor: '#FFF5EE',
    borderRadius: Layout.radius['2xl'],
    borderWidth: 1,
    borderColor: '#FED7AA',
    padding: 20,
    marginBottom: 22,
    shadowColor: '#FF7243',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  heroOrbCol: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  claraTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  claraOnlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  claraTagText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
    color: '#FF7243',
    letterSpacing: 1,
  },
  claraQuote: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.medium,
    color: Colors.textPrimary,
    lineHeight: FontSize.base * 1.45,
    marginBottom: 16,
  },
  chatActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#FF7243',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Layout.radius.full,
    shadowColor: '#FF7243',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  chatActionText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  sectionSub: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  checkedInBadge: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: '#059669',
  },
  whiteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Layout.radius.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    marginBottom: 22,
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  actionTile: {
    width: '48%',
  },
  tileCard: {
    borderRadius: Layout.radius.xl,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  tileIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  tileTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 3,
  },
  tileDesc: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
  },
  affirmationActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    padding: 4,
  },
  affirmationCard: {
    backgroundColor: '#FEFCE8',
    borderRadius: Layout.radius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FEF08A',
    marginBottom: 16,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  affirmationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  quoteIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryPillText: {
    fontSize: 9,
    fontFamily: FontFamily.bold,
    color: '#D97706',
    letterSpacing: 0.8,
  },
  affirmationText: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    lineHeight: FontSize.lg * 1.5,
  },
});
