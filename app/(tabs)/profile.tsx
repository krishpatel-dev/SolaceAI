import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { GlassCard } from '../../components/ui/GlassCard';
import { useAuthStore } from '../../store/authStore';
import {
  scheduleDailyMoodReminder,
  scheduleAffirmationReminder,
  sendInstantWellnessNotification,
} from '../../lib/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuthStore();
  const [dailyMoodReminder, setDailyMoodReminder] = useState(true);
  const [morningAffirmation, setMorningAffirmation] = useState(true);
  const [bedtimeBreathe, setBedtimeBreathe] = useState(true);
  const [companionTone, setCompanionTone] = useState<'Warm' | 'Zen' | 'Grounded'>('Warm');

  const handleToggleMoodReminder = async (val: boolean) => {
    setDailyMoodReminder(val);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (val) {
      await scheduleDailyMoodReminder(20, 0);
    }
  };

  const handleToggleAffirmation = async (val: boolean) => {
    setMorningAffirmation(val);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (val) {
      await scheduleAffirmationReminder(9, 0);
    }
  };

  const handleTestNotification = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    await sendInstantWellnessNotification(
      'Solace AI • Mindful Moment 🌸',
      'Take a deep breath and relax your shoulders. Clara is here whenever you need peace.'
    );
    Alert.alert(
      'Notification Sent ✨',
      'A gentle wellness reminder was triggered. Check your device notification tray!'
    );
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          await AsyncStorage.removeItem('solace_user_profile');
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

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
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Sanctuary Settings</Text>
          </View>

          {/* User Profile Card */}
          <GlassCard style={styles.profileCard} padding={20}>
            <View style={styles.profileRow}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitial}>
                  {user?.name ? user.name[0].toUpperCase() : 'K'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.userName}>{user?.name ?? 'Krish'}</Text>
                <Text style={styles.userEmail}>{user?.email ?? 'krish@solace.ai'}</Text>
                <View style={styles.memberBadge}>
                  <Text style={styles.memberBadgeText}>FOUNDING MEMBER • 2026</Text>
                </View>
              </View>
            </View>

            {/* Streak & Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statCol}>
                <View style={styles.statIconBadge}>
                  <Ionicons name="flame" size={18} color="#FF7243" />
                </View>
                <Text style={styles.statVal}>{Math.max(user?.streakDays ?? 1, 1)}d</Text>
                <Text style={styles.statLabel}>Day Streak</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCol}>
                <View style={styles.statIconBadge}>
                  <Ionicons name="flower" size={18} color="#10B981" />
                </View>
                <Text style={styles.statVal}>{Math.max(user?.totalSessions ?? 1, 1)}</Text>
                <Text style={styles.statLabel}>Mindful Acts</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCol}>
                <View style={styles.statIconBadge}>
                  <Ionicons name="heart" size={18} color="#EC4899" />
                </View>
                <Text style={styles.statVal}>98%</Text>
                <Text style={styles.statLabel}>Serenity</Text>
              </View>
            </View>
          </GlassCard>

          {/* Reminders & Notifications Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Gentle Notifications</Text>
            <Text style={styles.sectionSub}>Mindful habit building</Text>
          </View>

          <GlassCard style={styles.card} padding={16}>
            {/* Daily Mood Check-in Toggle */}
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Evening Mood Check-in</Text>
                <Text style={styles.settingDesc}>Gentle check-in at 8:00 PM</Text>
              </View>
              <Switch
                value={dailyMoodReminder}
                onValueChange={handleToggleMoodReminder}
                trackColor={{ false: '#E2E8F0', true: Colors.coral }}
                thumbColor={Colors.white}
              />
            </View>

            <View style={styles.rowDivider} />

            {/* Morning Affirmation Toggle */}
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Morning Affirmation</Text>
                <Text style={styles.settingDesc}>Grounding wisdom at 9:00 AM</Text>
              </View>
              <Switch
                value={morningAffirmation}
                onValueChange={handleToggleAffirmation}
                trackColor={{ false: '#E2E8F0', true: Colors.coral }}
                thumbColor={Colors.white}
              />
            </View>

            <View style={styles.rowDivider} />

            {/* Bedtime Relaxation Toggle */}
            <View style={styles.settingRow}>
              <View style={styles.settingTextCol}>
                <Text style={styles.settingTitle}>Bedtime Breathing Prompt</Text>
                <Text style={styles.settingDesc}>4-7-8 wind down before sleep</Text>
              </View>
              <Switch
                value={bedtimeBreathe}
                onValueChange={(val) => {
                  setBedtimeBreathe(val);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                }}
                trackColor={{ false: '#E2E8F0', true: Colors.coral }}
                thumbColor={Colors.white}
              />
            </View>

            <View style={styles.rowDivider} />

            {/* Instant Notification Tester Button */}
            <TouchableOpacity
              onPress={handleTestNotification}
              style={styles.testNotificationBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="notifications-outline" size={18} color="#FF7243" />
              <Text style={styles.testNotificationText}>
                Send Test Wellness Notification Now
              </Text>
            </TouchableOpacity>
          </GlassCard>

          {/* AI Companion Persona Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Companion Personality</Text>
            <Text style={styles.sectionSub}>How Clara converses with you</Text>
          </View>

          <GlassCard style={styles.card} padding={16}>
            <View style={styles.toneSelectorRow}>
              {(['Warm', 'Zen', 'Grounded'] as const).map((tone) => {
                const isSelected = companionTone === tone;
                return (
                  <TouchableOpacity
                    key={tone}
                    onPress={() => {
                      setCompanionTone(tone);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                    }}
                    style={[
                      styles.tonePill,
                      isSelected && styles.tonePillSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tonePillText,
                        isSelected && styles.tonePillTextSelected,
                      ]}
                    >
                      {tone === 'Warm' && '💖 '}
                      {tone === 'Zen' && '🧘 '}
                      {tone === 'Grounded' && '🌲 '}
                      {tone}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={styles.toneDesc}>
              {companionTone === 'Warm' &&
                'Empathetic, caring, and emotionally attuned to all of your feelings.'}
              {companionTone === 'Zen' &&
                'Tranquil, mindful, and focused on breathing and spacious awareness.'}
              {companionTone === 'Grounded' &&
                'Calm, practical, and focused on tangible routines and steady steps.'}
            </Text>
          </GlassCard>

          {/* App Info & Sign Out */}
          <View style={styles.actionSection}>
            <TouchableOpacity
              onPress={handleSignOut}
              style={styles.signOutBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              <Text style={styles.signOutText}>Sign Out of Solace</Text>
            </TouchableOpacity>

            <Text style={styles.versionText}>
              Solace AI • Hackathon Edition v1.0.0
            </Text>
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
    paddingTop: 14,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: FontSize['2xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
  },
  profileCard: {
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 20,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF2EB',
    borderWidth: 2,
    borderColor: 'rgba(255, 114, 67, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: FontSize.xl,
    fontFamily: FontFamily.extraBold,
    color: '#FF7243',
  },
  userName: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  userEmail: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  memberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFF2EB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 6,
  },
  memberBadgeText: {
    fontSize: 9,
    fontFamily: FontFamily.bold,
    color: '#FF7243',
    letterSpacing: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
    paddingTop: 16,
  },
  statCol: {
    alignItems: 'center',
    flex: 1,
  },
  statIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F9F7F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statVal: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  sectionSub: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: 2,
  },
  card: {
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  settingTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  settingTitle: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
  },
  settingDesc: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  rowDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    marginVertical: 10,
  },
  testNotificationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFF2EB',
    borderWidth: 1,
    borderColor: 'rgba(255, 114, 67, 0.25)',
    borderRadius: Layout.radius.md,
    paddingVertical: 12,
    marginTop: 6,
  },
  testNotificationText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: '#FF7243',
  },
  toneSelectorRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  tonePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Layout.radius.md,
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tonePillSelected: {
    backgroundColor: '#FFF2EB',
    borderColor: '#FF7243',
  },
  tonePillText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  tonePillTextSelected: {
    color: '#FF7243',
    fontFamily: FontFamily.bold,
  },
  toneDesc: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  actionSection: {
    alignItems: 'center',
    marginTop: 10,
    gap: 14,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: Layout.radius.full,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  signOutText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: '#EF4444',
  },
  versionText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
});
