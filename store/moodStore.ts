import { create } from 'zustand';
import { MoodEntry, MoodLevel } from '../types';

interface MoodState {
  todaysMood: MoodLevel | null;
  moodHistory: MoodEntry[];
  hasCheckedInToday: boolean;

  setTodaysMood: (mood: MoodLevel) => void;
  addMoodEntry: (entry: MoodEntry) => void;
  setMoodHistory: (history: MoodEntry[]) => void;
}

export const useMoodStore = create<MoodState>((set) => ({
  todaysMood: null,
  moodHistory: [],
  hasCheckedInToday: false,

  setTodaysMood: (mood) =>
    set({ todaysMood: mood, hasCheckedInToday: true }),

  addMoodEntry: (entry) =>
    set((state) => ({
      moodHistory: [entry, ...state.moodHistory],
    })),

  setMoodHistory: (moodHistory) => set({ moodHistory }),
}));
