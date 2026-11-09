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

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Details', 'Please provide both email and password.');
      return;
    }

    setLoading(true);
    if (!isSupabaseConfigured) {
      const localProfile = {
        id: `local-${Date.now()}`,
        email: email.trim(),
        name: email.split('@')[0],
        streakDays: 3,
        totalSessions: 7,
        joinedAt: new Date().toISOString(),
        notificationsEnabled: true,
      };
      useAuthStore.getState().setUser(localProfile);
      await AsyncStorage.setItem('solace_user_profile', JSON.stringify(localProfile));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setLoading(false);
      router.replace('/(tabs)');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) throw error;

      if (data?.user) {
        const profile = {
          id: data.user.id,
          email: data.user.email ?? email,
          name: data.user.user_metadata?.name || email.split('@')[0],
          streakDays: 3,
          totalSessions: 7,
          joinedAt: new Date().toISOString(),
          notificationsEnabled: true,
        };
        useAuthStore.getState().setUser(profile);
        await AsyncStorage.setItem('solace_user_profile', JSON.stringify(profile));
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        router.replace('/(tabs)');
      }
    } catch (err: any) {
      Alert.alert('Notice', err.message || 'Unable to sign in. You can also explore in Demo Mode.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const demoProfile = {
      id: 'demo-user-1',
      email: 'alex@solace.ai',
      name: 'Krish',
      streakDays: 5,
      totalSessions: 14,
      joinedAt: new Date().toISOString(),
      notificationsEnabled: true,
      morningReminderTime: '09:00',
      eveningReminderTime: '21:00',
    };
    useAuthStore.getState().setUser(demoProfile);
    await AsyncStorage.setItem('solace_user_profile', JSON.stringify(demoProfile));
    router.replace('/(tabs)');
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
            {/* Header with Mascot */}
            <View style={styles.header}>
              <AnimatedOrb size={68} state="idle" />
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Your calm space is ready for you 🌸</Text>
            </View>

            {/* Clean White Card */}
            <View style={styles.card}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={[styles.input, focusedField === 'email' && styles.inputFocused]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="krish@example.com"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  selectionColor={Colors.coral}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={[styles.input, focusedField === 'password' && styles.inputFocused]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={Colors.textMuted}
                  secureTextEntry
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  selectionColor={Colors.coral}
                />
              </View>

              <GradientButton
                label="Sign In"
                onPress={handleLogin}
                loading={loading}
                colors={['#FF7243', '#FF5E62']}
                size="lg"
                style={styles.submitBtn}
              />

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <GradientButton
                label="✨ Explore as Guest (Demo Mode)"
                onPress={handleDemoLogin}
                variant="soft"
                size="md"
              />
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>New to Solace? </Text>
              <Link href="/(auth)/signup" asChild>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.footerLink}>Create Account</Text>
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
    paddingVertical: 32,
    gap: 8,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontFamily: FontFamily.extraBold,
    color: Colors.textPrimary,
    marginTop: 8,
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
    marginTop: 8,
    width: '100%',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 18,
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
    color: '#FF7243',
  },
});
