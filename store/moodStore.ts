import { create } from 'zustand';
import { MoodEntry, MoodLevel } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface MoodState {
  todaysMood: MoodLevel | null;
  moodHistory: MoodEntry[];
  hasCheckedInToday: boolean;

  setTodaysMood: (mood: MoodLevel) => void;
  addMoodEntry: (entry: MoodEntry) => void;
  setMoodHistory: (history: MoodEntry[]) => void;

  // Supabase-backed actions
  logMood: (userId: string, mood: MoodLevel, note?: string, tag?: string) => Promise<void>;
  loadMoodHistory: (userId: string) => Promise<void>;
}

export const useMoodStore = create<MoodState>((set, get) => ({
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

  logMood: async (userId, mood, note, tag) => {
    // Optimistic local update first
    const entry: MoodEntry = {
      id: `local-${Date.now()}`,
      userId,
      moodLevel: mood,
      note,
      tag,
      createdAt: new Date().toISOString(),
    };
    get().addMoodEntry(entry);
    set({ todaysMood: mood, hasCheckedInToday: true });

    if (!isSupabaseConfigured) return;

    try {
      const { data } = await supabase
        .from('mood_entries')
        .insert({
          user_id: userId,
          mood_level: mood,
          note: note ?? null,
          tag: tag ?? null,
        })
        .select()
        .single();

      if (data) {
        // Replace the optimistic entry with the real one
        const realEntry: MoodEntry = {
          id: data.id,
          userId: data.user_id,
          moodLevel: data.mood_level,
          note: data.note,
          tag: data.tag,
          createdAt: data.created_at,
        };
        set((state) => ({
          moodHistory: state.moodHistory.map((e) =>
            e.id === entry.id ? realEntry : e
          ),
        }));
      }
    } catch (err) {
      console.warn('logMood error:', err);
    }
  },

  loadMoodHistory: async (userId) => {
    if (!isSupabaseConfigured) return;
    try {
      const { data } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30);

      if (data) {
        const history: MoodEntry[] = data.map((row) => ({
          id: row.id,
          userId: row.user_id,
          moodLevel: row.mood_level as MoodLevel,
          note: row.note,
          tag: row.tag,
          createdAt: row.created_at,
        }));
        set({ moodHistory: history });

        // Check if user already checked in today
        const today = new Date().toDateString();
        const todayEntry = history.find(
          (e) => new Date(e.createdAt).toDateString() === today
        );
        if (todayEntry) {
          set({ todaysMood: todayEntry.moodLevel, hasCheckedInToday: true });
        }
      }
    } catch (err) {
      console.warn('loadMoodHistory error:', err);
    }
  },
}));
