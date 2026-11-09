import { create } from 'zustand';
import { UserProfile } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;

  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setHasCompletedOnboarding: (value: boolean) => void;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  recordActivity: () => Promise<void>;

  // Real auth actions (require Supabase to be configured)
  signUpWithEmail: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  signInWithEmail: (email: string, password: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  hasCompletedOnboarding: false,

  setUser: (user) => {
    // Ensure streak is at least 1 for any active user
    const adjusted = user
      ? {
          ...user,
          streakDays: Math.max(user.streakDays || 0, 1),
          totalSessions: Math.max(user.totalSessions || 0, 1),
        }
      : null;
    set({ user: adjusted, isAuthenticated: !!adjusted, isLoading: false });
    if (adjusted) {
      AsyncStorage.setItem('solace_user_profile', JSON.stringify(adjusted)).catch(() => {});
    }
  },

  setLoading: (isLoading) => set({ isLoading }),

  setHasCompletedOnboarding: (value) =>
    set({ hasCompletedOnboarding: value }),

  signOut: async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Sign out notice:', err);
      }
    }
    await AsyncStorage.removeItem('solace_user_profile').catch(() => {});
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (data) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...data };
    set({ user: updated });
    await AsyncStorage.setItem('solace_user_profile', JSON.stringify(updated)).catch(() => {});

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('profiles')
          .update({
            name: updated.name,
            notifications_enabled: updated.notificationsEnabled,
            companion_tone: updated.companionTone,
            streak_days: updated.streakDays,
            total_sessions: updated.totalSessions,
            updated_at: new Date().toISOString(),
          })
          .eq('id', current.id);
      } catch (err) {
        console.warn('Profile update error:', err);
      }
    }
  },

  recordActivity: async () => {
    const current = get().user;
    if (!current) return;

    const today = new Date().toISOString().split('T')[0];
    const lastActive = current.lastActiveDate;

    let newStreak = current.streakDays || 0;

    if (!lastActive) {
      newStreak = Math.max(newStreak, 1);
    } else if (lastActive === today) {
      newStreak = Math.max(newStreak, 1);
    } else {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      if (lastActive === yesterday) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    }

    const newSessions = (current.totalSessions || 0) + 1;

    const updated: UserProfile = {
      ...current,
      streakDays: newStreak,
      totalSessions: newSessions,
      lastActiveDate: today,
    };

    set({ user: updated });
    await AsyncStorage.setItem('solace_user_profile', JSON.stringify(updated)).catch(() => {});

    if (isSupabaseConfigured && current.id && !current.id.startsWith('local-') && !current.id.startsWith('demo-')) {
      try {
        await supabase
          .from('profiles')
          .update({
            streak_days: newStreak,
            total_sessions: newSessions,
            updated_at: new Date().toISOString(),
          })
          .eq('id', current.id);
      } catch (err) {
        console.warn('Streak sync error:', err);
      }
    }
  },

  signUpWithEmail: async (email, password, name) => {
    const today = new Date().toISOString().split('T')[0];
    if (!isSupabaseConfigured) {
      const demoUser: UserProfile = {
        id: `demo-${Date.now()}`,
        email,
        name,
        streakDays: 1,
        totalSessions: 1,
        lastActiveDate: today,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
        companionTone: 'gentle',
      };
      get().setUser(demoUser);
      return { error: null };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      if (error) return { error: error.message };
      if (data.user) {
        await get().refreshProfile();
      }
      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Sign up failed' };
    }
  },

  signInWithEmail: async (email, password) => {
    const today = new Date().toISOString().split('T')[0];
    if (!isSupabaseConfigured) {
      const demoUser: UserProfile = {
        id: `demo-${Date.now()}`,
        email,
        name: email.split('@')[0],
        streakDays: 1,
        totalSessions: 1,
        lastActiveDate: today,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
        companionTone: 'gentle',
      };
      get().setUser(demoUser);
      return { error: null };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      if (data.user) {
        await get().refreshProfile();
      }
      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Sign in failed' };
    }
  },

  refreshProfile: async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (!authData.user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authData.user.id)
        .single();

      if (profile) {
        const today = new Date().toISOString().split('T')[0];
        // Ensure streak is at least 1 upon active session
        const streak = Math.max(profile.streak_days ?? 0, 1);
        const sessions = Math.max(profile.total_sessions ?? 0, 1);

        const userProfile: UserProfile = {
          id: profile.id,
          email: profile.email ?? authData.user.email ?? '',
          name: profile.name ?? authData.user.email?.split('@')[0] ?? 'Friend',
          streakDays: streak,
          totalSessions: sessions,
          lastActiveDate: today,
          joinedAt: profile.joined_at,
          notificationsEnabled: profile.notifications_enabled ?? true,
          companionTone: profile.companion_tone ?? 'gentle',
        };
        get().setUser(userProfile);
      }
    } catch (err) {
      console.warn('refreshProfile error:', err);
      set({ isLoading: false });
    }
  },
}));
