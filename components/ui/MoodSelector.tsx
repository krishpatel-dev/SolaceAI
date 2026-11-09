import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MoodLevel } from '../../types';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { LinearGradient } from 'expo-linear-gradient';

export const MOOD_CONFIG: Record<
  MoodLevel,
  { emoji: string; label: string; color: string; gradient: [string, string]; bg: string }
> = {
  1: {
    emoji: '🌧️',
    label: 'Overwhelmed',
    color: '#EF4444',
    gradient: ['#FCA5A5', '#EF4444'],
    bg: '#FEF2F2',
  },
  2: {
    emoji: '☁️',
    label: 'Down',
    color: '#F97316',
    gradient: ['#FDBA74', '#F97316'],
    bg: '#FFF7ED',
  },
  3: {
    emoji: '⛅',
    label: 'Okay',
    color: '#D97706',
    gradient: ['#FDE68A', '#F59E0B'],
    bg: '#FEFCE8',
  },
  4: {
    emoji: '☀️',
    label: 'Good',
    color: '#7C3AED',
    gradient: ['#DDD6FE', '#7C3AED'],
    bg: '#F5F3FF',
  },
  5: {
    emoji: '✨',
    label: 'Radiant',
    color: '#059669',
    gradient: ['#A7F3D0', '#10B981'],
    bg: '#ECFDF5',
  },
};

interface MoodSelectorProps {
  selectedMood: MoodLevel | null;
  onSelectMood: (mood: MoodLevel, note?: string) => void;
  showNoteInput?: boolean;
  onFocus?: () => void;
}

export function MoodSelector({
  selectedMood,
  onSelectMood,
  showNoteInput = true,
  onFocus,
}: MoodSelectorProps) {
  const [note, setNote] = useState('');
  const [activeMood, setActiveMood] = useState<MoodLevel | null>(selectedMood);

  const handlePick = (mood: MoodLevel) => {
    setActiveMood(mood);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onSelectMood(mood, note.trim() || undefined);
  };

  const handleNoteSubmit = () => {
    if (activeMood) {
      onSelectMood(activeMood, note.trim() || undefined);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {([1, 2, 3, 4, 5] as MoodLevel[]).map((level) => {
          const cfg = MOOD_CONFIG[level];
          const isSelected = activeMood === level;

          return (
            <TouchableOpacity
              key={level}
              activeOpacity={0.8}
              onPress={() => handlePick(level)}
              style={styles.moodItem}
            >
              {isSelected ? (
                <LinearGradient
                  colors={cfg.gradient}
                  style={[styles.emojiCircle, styles.emojiCircleSelected]}
                >
                  <Text style={styles.emoji}>{cfg.emoji}</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.emojiCircle, { backgroundColor: cfg.bg }]}>
                  <Text style={styles.emoji}>{cfg.emoji}</Text>
                </View>
              )}
              <Text
                style={[
                  styles.label,
                  isSelected
                    ? { color: cfg.color, fontFamily: FontFamily.bold }
                    : { color: Colors.textSecondary },
                ]}
              >
                {cfg.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {showNoteInput && activeMood !== null && (
        <View style={styles.noteContainer}>
          <TextInput
            style={styles.noteInput}
            placeholder="Add a gentle thought or tag (optional)..."
            placeholderTextColor={Colors.textMuted}
            value={note}
            onChangeText={setNote}
            onFocus={onFocus}
            onBlur={handleNoteSubmit}
            returnKeyType="done"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moodItem: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  emojiCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  emojiCircleSelected: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.12 }],
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 6,
  },
  emoji: {
    fontSize: 26,
  },
  label: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.medium,
    textAlign: 'center',
  },
  noteContainer: {
    marginTop: 16,
    backgroundColor: '#FAF8F5',
    borderRadius: Layout.radius.md,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  noteInput: {
    color: Colors.textPrimary,
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
  },
});
