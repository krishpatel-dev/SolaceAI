import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router, Link } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { FontFamily, FontSize } from '../../constants/Typography';
import { Layout } from '../../constants/Layout';
import { GradientButton } from '../../components/ui/GradientButton';
import { AnimatedOrb } from '../../components/ui/AnimatedOrb';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<'name' | 'email' | 'password' | null>(null);

  const handleGoogleSignIn = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    if (!isSupabaseConfigured) {
      const demoProfile = {
        id: `google-user-${Date.now()}`,
        email: 'user@gmail.com',
        name: 'Google User',
        streakDays: 1,
        totalSessions: 1,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
      };
      useAuthStore.getState().setUser(demoProfile);
      await AsyncStorage.setItem('solace_user_profile', JSON.stringify(demoProfile));
      router.replace('/(tabs)');
      return;
    }
    try {
      const redirectUri = AuthSession.makeRedirectUri();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: redirectUri, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (!data.url) throw new Error('No auth URL returned');

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUri);
      if (result.type === 'success') {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session?.user) {
          const u = sessionData.session.user;
          const profile = {
            id: u.id,
            email: u.email ?? '',
            name: u.user_metadata?.full_name ?? u.user_metadata?.name ?? u.email?.split('@')[0] ?? 'Friend',
            streakDays: 0,
            totalSessions: 0,
            joinedAt: new Date().toISOString(),
            notificationsEnabled: true,
          };
          useAuthStore.getState().setUser(profile);
          await AsyncStorage.setItem('solace_user_profile', JSON.stringify(profile));
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          router.replace('/(tabs)');
        }
      }
    } catch (err: any) {
      Alert.alert(
        'Google Sign-Up Notice',
        err.message || 'To use real Google Sign-In, enable Google Provider in Supabase. You can also sign up with email right above!'
      );
    }
  };

  const handleSignup = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Incomplete Form', 'Please fill in your name, email, and password.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Security', 'Password should be at least 6 characters.');
      return;
    }

    setLoading(true);
    if (!isSupabaseConfigured) {
      const profile = {
        id: `user-${Date.now()}`,
        email: email.trim(),
        name: name.trim(),
        streakDays: 1,
        totalSessions: 1,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
      };

      useAuthStore.getState().setUser(profile);
      await AsyncStorage.setItem('solace_user_profile', JSON.stringify(profile));
      setLoading(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.replace('/(tabs)');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim(),
        options: {
          data: { name: name.trim() },
        },
      });

      if (error) throw error;

      // If email confirmation is ON, data.user exists but data.session is null.
      // We still create the local profile so the user can use the app.
      // The DB profile row is created by the trigger once they confirm their email.
      const needsConfirmation = data?.user && !data?.session;

      const profile = {
        id: data?.user?.id ?? `user-${Date.now()}`,
        email: email.trim(),
        name: name.trim(),
        streakDays: 0,
        totalSessions: 0,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
      };

      useAuthStore.getState().setUser(profile);
      await AsyncStorage.setItem('solace_user_profile', JSON.stringify(profile));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

      if (needsConfirmation) {
        Alert.alert(
          '✉️ Check Your Email',
          `We sent a confirmation link to ${email.trim()}. Click it to fully activate your account.\n\nYou can still use the app now!`,
          [{ text: 'Got it!', onPress: () => router.replace('/(tabs)') }]
        );
      } else {
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      Alert.alert('Sign Up Failed', err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <SafeAreaView style={styles.inner}>
            {/* Header */}
            <View style={styles.header}>
              <AnimatedOrb size={64} state="happy" />
              <Text style={styles.title}>Begin Your Journey</Text>
              <Text style={styles.subtitle}>A kinder relationship with your mind starts here ✨</Text>
            </View>

            {/* Clean White Card */}
            <View style={styles.card}>
              {/* Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Your Name</Text>
                <TextInput
                  style={[styles.input, focusedField === 'name' && styles.inputFocused]}
                  value={name}
                  onChangeText={setName}
                  placeholder="How can Clara address you?"
                  placeholderTextColor={Colors.textMuted}
                  autoCapitalize="words"
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  selectionColor={Colors.coral}
                />
              </View>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={[styles.input, focusedField === 'email' && styles.inputFocused]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  selectionColor={Colors.coral}
                />
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Create Password</Text>
                <TextInput
                  style={[styles.input, focusedField === 'password' && styles.inputFocused]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="At least 6 characters"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  selectionColor={Colors.coral}
                />
              </View>

              {/* Action button */}
              <GradientButton
                label="Create My Sanctuary"
                onPress={handleSignup}
                loading={loading}
                size="lg"
                colors={['#FF7243', '#FF5E62']}
                style={styles.submitBtn}
              />

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Google Sign-In */}
              <TouchableOpacity
                style={styles.googleBtn}
                onPress={handleGoogleSignIn}
                activeOpacity={0.8}
              >
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </TouchableOpacity>

              <Text style={styles.disclaimer}>
                Your thoughts, moods, and reflections remain 100% private to you. 🔒
              </Text>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Link href="/(auth)/login" asChild>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.footerLink}>Sign In</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </SafeAreaView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },
  keyboardView: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
    marginTop: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Layout.radius['2xl'],
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    shadowColor: '#1E1B2E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
  },
  fieldGroup: {
    marginBottom: 16,
    gap: 6,
  },
  label: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.semiBold,
    color: Colors.textSecondary,
  },
  input: {
    backgroundColor: '#F9F7F2',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: Layout.radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textPrimary,
  },
  inputFocused: {
    borderColor: '#FF7243',
    backgroundColor: '#FFFFFF',
  },
  submitBtn: {
    marginTop: 10,
    width: '100%',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
  },
  dividerText: {
    fontSize: FontSize.sm,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  googleIcon: {
    fontSize: 18,
    fontFamily: 'serif',
    fontWeight: '700',
    color: '#4285F4',
  },
  googleBtnText: {
    fontSize: 15,
    fontFamily: FontFamily.semiBold,
    color: '#1E1B2E',
  },
  disclaimer: {
    fontSize: FontSize.xs,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 24,
  },
  footerText: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.regular,
    color: Colors.textMuted,
  },
  footerLink: {
    fontSize: FontSize.base,
    fontFamily: FontFamily.bold,
    color: Colors.coral,
  },
});
