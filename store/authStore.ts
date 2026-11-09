import { create } from 'zustand';
import { UserProfile } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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

  setUser: (user) =>
    set({ user, isAuthenticated: !!user, isLoading: false }),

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
    set({ user: null, isAuthenticated: false });
  },

  updateProfile: async (data) => {
    const current = get().user;
    if (!current) return;
    const updated = { ...current, ...data };
    set({ user: updated });

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('profiles')
          .update({
            name: updated.name,
            notifications_enabled: updated.notificationsEnabled,
            companion_tone: updated.companionTone,
            updated_at: new Date().toISOString(),
          })
          .eq('id', current.id);
      } catch (err) {
        console.warn('Profile update error:', err);
      }
    }
  },

  signUpWithEmail: async (email, password, name) => {
    if (!isSupabaseConfigured) {
      // Demo mode — create a local user
      const demoUser: UserProfile = {
        id: `demo-${Date.now()}`,
        email,
        name,
        streakDays: 0,
        totalSessions: 0,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
        companionTone: 'gentle',
      };
      set({ user: demoUser, isAuthenticated: true, hasCompletedOnboarding: true });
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
        // Profile row is created by DB trigger; just load it
        await get().refreshProfile();
      }
      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err.message : 'Sign up failed' };
    }
  },

  signInWithEmail: async (email, password) => {
    if (!isSupabaseConfigured) {
      // Demo mode
      const demoUser: UserProfile = {
        id: `demo-${Date.now()}`,
        email,
        name: email.split('@')[0],
        streakDays: 1,
        totalSessions: 3,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
        companionTone: 'gentle',
      };
      set({ user: demoUser, isAuthenticated: true, hasCompletedOnboarding: true });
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
        const userProfile: UserProfile = {
          id: profile.id,
          email: profile.email ?? authData.user.email ?? '',
          name: profile.name ?? authData.user.email?.split('@')[0] ?? 'Friend',
          streakDays: profile.streak_days ?? 0,
          totalSessions: profile.total_sessions ?? 0,
          joinedAt: profile.joined_at,
          notificationsEnabled: profile.notifications_enabled ?? true,
          companionTone: profile.companion_tone ?? 'gentle',
        };
        set({ user: userProfile, isAuthenticated: true, isLoading: false });
      }
    } catch (err) {
      console.warn('refreshProfile error:', err);
      set({ isLoading: false });
    }
  },
}));
