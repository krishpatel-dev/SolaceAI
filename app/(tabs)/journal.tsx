import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Keyboard,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { GlassCard } from '../../components/ui/GlassCard';
import { MOOD_CONFIG } from '../../components/ui/MoodSelector';
import { useAuthStore } from '../../store/authStore';
import { MoodLevel } from '../../types';
import * as Haptics from 'expo-haptics';

interface JournalEntry {
  id: string;
  mood: MoodLevel;
  title: string;
  content: string;
  tag: string;
  date: string;
}

const SAMPLE_ENTRIES: JournalEntry[] = [
  {
    id: 'entry-1',
    mood: 5,
    title: 'Peaceful morning walk',
    content:
      'Took a 20-minute walk through the park before starting work. The fresh air and morning sunlight completely shifted my perspective today.',
    tag: 'Gratitude',
    date: 'Today, 8:45 AM',
  },
  {
    id: 'entry-2',
    mood: 4,
    title: 'Breakthrough on difficult project',
    content:
      'Managed to solve the issue that has been stressing me out all week. Celebrated with a warm cup of herbal tea.',
    tag: 'Accomplishment',
    date: 'Yesterday, 6:15 PM',
  },
  {
    id: 'entry-3',
    mood: 2,
    title: 'Felt a bit drained by afternoon',
    content:
      'Too many meetings in a row. Did a 4-7-8 breathing session with Luma and it really helped calm the racing thoughts.',
    tag: 'Release',
    date: 'Nov 5, 3:30 PM',
  },
  {
    id: 'entry-4',
    mood: 3,
    title: 'Steady and grounded',
    content:
      'Nothing particularly high or low today. Appreciating this calm neutral space.',
    tag: 'Reflection',
    date: 'Nov 4, 9:20 PM',
  },
];

const GRATITUDE_PROMPTS = [
  'What brought you a moment of genuine joy today?',
  'Who is someone you are deeply grateful for right now?',
  'What is one small kindness you showed yourself today?',
  'What is a challenge that helped you grow recently?',
];

const TAGS = ['Gratitude', 'Reflection', 'Release', 'Growth', 'Sleep'];

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const [entries, setEntries] = useState<JournalEntry[]>(SAMPLE_ENTRIES);
  const [isWriting, setIsWriting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [selectedTag, setSelectedTag] = useState(TAGS[0]);
  const [selectedMood, setSelectedMood] = useState<MoodLevel>(4);
  const [promptIndex, setPromptIndex] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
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

  const cyclePrompt = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setPromptIndex((prev) => (prev + 1) % GRATITUDE_PROMPTS.length);
  };

  const handleSaveEntry = () => {
    if (!newContent.trim()) {
      Alert.alert('Empty Entry', 'Please write a few thoughts before saving.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const newEntry: JournalEntry = {
      id: `entry-${Date.now()}`,
      mood: selectedMood,
      title: newTitle.trim() || 'Daily Reflection',
      content: newContent.trim(),
      tag: selectedTag,
      date: 'Just now',
    };

    setEntries([newEntry, ...entries]);
    useAuthStore.getState().recordActivity();
    setNewTitle('');
    setNewContent('');
    setIsWriting(false);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingBottom:
                keyboardHeight > 0
                  ? keyboardHeight + 80
                  : Math.max(insets.bottom, 16) + 85,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Reflections</Text>
              <Text style={styles.headerSubtitle}>
                A private sanctuary for your heart & mind
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setIsWriting(!isWriting)}
              style={styles.newEntryBtn}
              activeOpacity={0.8}
            >
              <Ionicons
                name={isWriting ? 'close' : 'create-outline'}
                size={18}
                color={Colors.white}
              />
              <Text style={styles.newEntryText}>{isWriting ? 'Cancel' : 'New Note'}</Text>
            </TouchableOpacity>
          </View>

          {/* Weekly Mood Trend Bar */}
          <GlassCard style={styles.trendCard} padding={18}>
            <View style={styles.trendHeader}>
              <View>
                <Text style={styles.trendTitle}>Weekly Emotional Climate</Text>
                <Text style={styles.trendSubtitle}>Last 7 days overview</Text>
              </View>
              <View style={styles.trendScoreBadge}>
                <Text style={styles.trendScore}>Balanced 🌿</Text>
              </View>
            </View>

            <View style={styles.barsContainer}>
              {[
                { day: 'M', level: 4, height: 65, color: '#8B5CF6' },
                { day: 'T', level: 3, height: 48, color: '#F59E0B' },
                { day: 'W', level: 5, height: 85, color: '#10B981' },
                { day: 'T', level: 2, height: 35, color: '#FF7243' },
                { day: 'F', level: 4, height: 65, color: '#8B5CF6' },
                { day: 'S', level: 5, height: 90, color: '#10B981' },
                { day: 'S', level: 4, height: 70, color: '#8B5CF6' },
              ].map((b, i) => (
                <View key={i} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: b.height, backgroundColor: b.color },
                      ]}
                    />
                  </View>
                  <Text style={styles.barDayLabel}>{b.day}</Text>
                </View>
              ))}
            </View>
          </GlassCard>

          {/* New Entry Composer */}
          {isWriting && (
            <View style={styles.composerCard}>
              <Text style={styles.composerHeading}>New Reflection</Text>

              {/* Inspiration prompt chip */}
              <TouchableOpacity
                onPress={cyclePrompt}
                style={styles.promptInspiration}
                activeOpacity={0.8}
              >
                <Ionicons name="sparkles" size={16} color="#FF7243" />
                <Text style={styles.promptInspirationText} numberOfLines={2}>
                  {GRATITUDE_PROMPTS[promptIndex]}
                </Text>
                <Ionicons name="refresh" size={16} color={Colors.textMuted} />
              </TouchableOpacity>

              {/* Mood selector in composer */}
              <View style={styles.composerMoodRow}>
                <Text style={styles.composerLabel}>How are you feeling?</Text>
                <View style={styles.composerMoodPills}>
                  {([1, 2, 3, 4, 5] as MoodLevel[]).map((lvl) => {
                    const cfg = MOOD_CONFIG[lvl];
                    const isSelected = selectedMood === lvl;
                    return (
                      <TouchableOpacity
                        key={lvl}
                        onPress={() => setSelectedMood(lvl)}
                        style={[
                          styles.composerMoodPill,
                          isSelected && styles.composerMoodPillActive,
                        ]}
                      >
                        <Text style={styles.composerMoodEmoji}>{cfg.emoji}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Tag selector */}
              <View style={styles.tagsRow}>
                {TAGS.map((tag) => (
                  <TouchableOpacity
                    key={tag}
                    onPress={() => setSelectedTag(tag)}
                    style={[
                      styles.tagChip,
                      selectedTag === tag && styles.tagChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagChipText,
                        selectedTag === tag && styles.tagChipTextActive,
                      ]}
                    >
                      {tag}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Title input */}
              <TextInput
                style={styles.composerTitleInput}
                placeholder="Give this reflection a title..."
                placeholderTextColor={Colors.textMuted}
                value={newTitle}
                onChangeText={setNewTitle}
                selectionColor={Colors.coral}
              />

              {/* Body input */}
              <TextInput
                style={styles.composerBodyInput}
                placeholder="Write freely... what is on your mind and heart?"
                placeholderTextColor={Colors.textMuted}
                value={newContent}
                onChangeText={setNewContent}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                selectionColor={Colors.coral}
              />

              {/* Save button */}
              <TouchableOpacity
                onPress={handleSaveEntry}
                style={styles.saveBtn}
                activeOpacity={0.8}
              >
                <Text style={styles.saveBtnText}>Save Reflection 🌿</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Past Reflections Feed */}
          <View style={styles.feedHeader}>
            <Text style={styles.feedTitle}>Past Reflections</Text>
            <Text style={styles.feedCount}>{entries.length} memories</Text>
          </View>

          {entries.map((entry) => {
            const moodCfg = MOOD_CONFIG[entry.mood];
            return (
              <GlassCard key={entry.id} style={styles.entryCard} padding={18}>
                <View style={styles.entryHeader}>
                  <View style={styles.entryMoodPill}>
                    <Text style={styles.entryMoodEmoji}>{moodCfg.emoji}</Text>
                    <Text style={styles.entryMoodLabel}>
                      {moodCfg.label}
                    </Text>
                  </View>

                  <View style={styles.entryRightMeta}>
                    <View style={styles.entryTagBadge}>
                      <Text style={styles.entryTagBadgeText}>{entry.tag}</Text>
                    </View>
                    <Text style={styles.entryDate}>{entry.date}</Text>
                  </View>
                </View>

                <Text style={styles.entryTitle}>{entry.title}</Text>
                <Text style={styles.entryContent}>{entry.content}</Text>
              </GlassCard>
            );
          })}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: FontSize['2xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
  },
  headerSubtitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  newEntryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.coral,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Layout.radius.full,
    shadowColor: Colors.coral,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  newEntryText: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: Colors.white,
  },
  trendCard: {
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  trendTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  trendSubtitle: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    marginTop: 1,
  },
  trendScoreBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Layout.radius.full,
  },
  trendScore: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.bold,
    color: '#059669',
  },
  barsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 105,
    paddingHorizontal: 6,
    paddingTop: 10,
  },
  barCol: {
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    width: 14,
    height: 80,
    backgroundColor: '#F3EFEA',
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 7,
  },
  barDayLabel: {
    fontSize: 11,
    fontFamily: FontFamily.medium,
    color: Colors.textMuted,
  },
  composerCard: {
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: Layout.radius['2xl'],
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 114, 67, 0.25)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  composerHeading: {
    fontSize: FontSize.lg,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  promptInspiration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF2EB',
    borderWidth: 1,
    borderColor: 'rgba(255, 114, 67, 0.2)',
    borderRadius: Layout.radius.md,
    padding: 12,
    marginBottom: 14,
  },
  promptInspirationText: {
    flex: 1,
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    color: '#FF7243',
    lineHeight: 18,
  },
  composerMoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  composerLabel: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.semiBold,
    color: Colors.textSecondary,
  },
  composerMoodPills: {
    flexDirection: 'row',
    gap: 8,
  },
  composerMoodPill: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerMoodPillActive: {
    backgroundColor: '#FFF2EB',
    borderColor: '#FF7243',
  },
  composerMoodEmoji: {
    fontSize: 16,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.radius.full,
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
  },
  tagChipActive: {
    backgroundColor: '#FFF2EB',
    borderColor: '#FF7243',
  },
  tagChipText: {
    fontSize: 11,
    fontFamily: FontFamily.medium,
    color: Colors.textSecondary,
  },
  tagChipTextActive: {
    color: '#FF7243',
    fontFamily: FontFamily.bold,
  },
  composerTitleInput: {
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: Layout.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: FontSize.base,
    fontFamily: FontFamily.semiBold,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  composerBodyInput: {
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: Layout.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textPrimary,
    minHeight: 90,
    marginBottom: 14,
  },
  saveBtn: {
    backgroundColor: Colors.coral,
    borderRadius: Layout.radius.full,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: Colors.coral,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 2,
  },
  saveBtnText: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.white,
  },
  feedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  feedTitle: {
    fontSize: FontSize.md,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  feedCount: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  entryCard: {
    marginBottom: 14,
    backgroundColor: '#FFFFFF',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  entryMoodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F9F7F2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Layout.radius.full,
  },
  entryMoodEmoji: {
    fontSize: 14,
  },
  entryMoodLabel: {
    fontSize: 11,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
  },
  entryRightMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  entryTagBadge: {
    backgroundColor: '#FFF2EB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  entryTagBadgeText: {
    fontSize: 10,
    fontFamily: FontFamily.bold,
    color: '#FF7243',
  },
  entryDate: {
    fontSize: 11,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  entryTitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  entryContent: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});
