import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components/PrimaryButton';
import { ApiError, isBackendConfigured } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export function CustomerAuthScreen() {
  const { login, register, sessionExpiredMessage, clearSessionExpiredMessage } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) {
      return;
    }
    if (mode === 'register' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'forgot') {
      setError('Password reset is not configured yet. Contact support for account recovery.');
      return;
    }
    if (password.length < (isBackendConfigured ? 10 : 6)) {
      setError(`Password must be at least ${isBackendConfigured ? 10 : 6} characters.`);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const user = mode === 'register'
        ? await register({ fullName: name.trim(), email: email.trim(), password })
        : await login({ email: email.trim(), password });
      router.replace(
        user.role === 'DELIVERY_AGENT'
          ? '/agent'
          : user.role === 'ADMIN'
            ? '/admin'
            : '/home',
      );
    } catch (submitError) {
      setError(submitError instanceof ApiError
        ? submitError.message
        : 'Unable to sign in right now. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const changeMode = (nextMode: 'login' | 'register' | 'forgot') => {
    setError('');
    clearSessionExpiredMessage();
    setMode(nextMode);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <MaterialCommunityIcons color={colors.ink} name="arrow-left" size={22} />
          </Pressable>

          <View style={styles.logoMark}>
            <MaterialCommunityIcons color={colors.white} name="package-variant-closed" size={24} />
          </View>
          <Text style={styles.eyebrow}>CUSTOMER ACCOUNT</Text>
          <Text style={styles.heading}>
            {mode === 'register' ? 'Create your account.' : mode === 'forgot' ? 'Reset your password.' : 'Welcome back.'}
          </Text>
          <Text style={styles.description}>
            {mode === 'register'
              ? 'Save your details and take control of every delivery.'
              : mode === 'forgot'
                ? 'Password recovery is not available until an email provider is configured.'
                : 'Sign in to manage your deliveries and preferred time slots.'}
          </Text>

          <View style={styles.form}>
            {mode === 'register' ? (
              <Field
                autoCapitalize="words"
                icon="account-outline"
                label="Full name"
                onChangeText={setName}
                placeholder="Jordan Davis"
                value={name}
              />
            ) : null}
            <Field
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              icon="email-outline"
              label="Email address"
              onChangeText={setEmail}
              placeholder="you@example.com"
              value={email}
            />
            {mode !== 'forgot' ? <View>
              <Field
                autoCapitalize="none"
                icon="lock-outline"
                label="Password"
                onChangeText={setPassword}
                placeholder="At least 6 characters"
                secureTextEntry={!showPassword}
                value={password}
              />
              <Pressable
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                accessibilityRole="button"
                onPress={() => setShowPassword((current) => !current)}
                style={styles.passwordToggle}
              >
                <MaterialCommunityIcons
                  color={colors.muted}
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={21}
                />
              </Pressable>
            </View> : null}
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {sessionExpiredMessage ? <Text style={styles.error}>{sessionExpiredMessage}</Text> : null}
            {mode !== 'forgot' ? (
              <PrimaryButton
                disabled={submitting}
                icon="arrow-right"
                label={submitting ? 'Please wait...' : mode === 'register' ? 'Create account' : 'Sign in'}
                onPress={submit}
              />
            ) : null}
            {mode === 'login' ? (
              <Pressable onPress={() => changeMode('forgot')} style={styles.forgotButton}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {mode === 'register' ? 'Already have an account?' : 'New to Slotly?'}
            </Text>
            <Pressable onPress={() => changeMode(mode === 'register' ? 'login' : 'register')}>
              <Text style={styles.switchAction}>{mode === 'register' ? 'Sign in' : 'Create account'}</Text>
            </Pressable>
          </View>
          {mode === 'forgot' ? (
            <Pressable onPress={() => changeMode('login')} style={styles.backToLogin}>
              <MaterialCommunityIcons color={colors.purple} name="arrow-left" size={16} />
              <Text style={styles.switchAction}>Back to sign in</Text>
            </Pressable>
          ) : null}
          <Text style={styles.mockNote}>
            {isBackendConfigured
              ? 'Account authentication uses the Slotly API. Delivery data is still in demo mode.'
              : 'Demo mode · sign-in is local and is not an authenticated account.'}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type FieldProps = {
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'email';
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  keyboardType?: 'default' | 'email-address';
  label: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  value: string;
};

function Field({
  autoCapitalize = 'sentences',
  autoComplete,
  icon,
  keyboardType = 'default',
  label,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  value,
}: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputContainer}>
        <MaterialCommunityIcons color={colors.muted} name={icon} size={20} />
        <TextInput
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          keyboardType={keyboardType}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A0A3B4"
          secureTextEntry={secureTextEntry}
          style={styles.input}
          value={value}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1 },
  keyboard: { flex: 1 },
  content: { padding: 24, paddingBottom: 35 },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    marginBottom: 28,
    width: 44,
  },
  logoMark: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 14,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  eyebrow: { color: colors.purple, fontSize: 11, fontWeight: '800', letterSpacing: 1.6, marginTop: 28 },
  heading: { color: colors.ink, fontSize: 36, fontWeight: '800', letterSpacing: -1, lineHeight: 41, marginTop: 10 },
  description: { color: colors.muted, fontSize: 15, lineHeight: 23, marginTop: 13 },
  form: { marginTop: 30 },
  field: { marginBottom: 18 },
  fieldLabel: { color: colors.ink, fontSize: 13, fontWeight: '700', marginBottom: 8 },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 11,
    minHeight: 54,
    paddingHorizontal: 16,
  },
  input: { color: colors.ink, flex: 1, fontSize: 15, minHeight: 52 },
  passwordToggle: { bottom: 15, padding: 4, position: 'absolute', right: 12 },
  error: { color: '#C94B5C', fontSize: 13, marginBottom: 14, marginTop: -4 },
  forgotButton: { alignSelf: 'flex-end', marginTop: 16 },
  forgotText: { color: colors.purple, fontSize: 13, fontWeight: '700' },
  switchRow: { alignItems: 'center', flexDirection: 'row', gap: 5, justifyContent: 'center', marginTop: 25 },
  switchText: { color: colors.muted, fontSize: 13 },
  switchAction: { color: colors.purple, fontSize: 13, fontWeight: '800' },
  backToLogin: { alignItems: 'center', flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 20 },
  mockNote: { color: '#A0A3B4', fontSize: 11, lineHeight: 17, marginTop: 26, textAlign: 'center' },
});
