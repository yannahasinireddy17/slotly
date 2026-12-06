import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getAccountProfile,
  getNotificationPreferences,
  setNotificationPreference,
  updateAccountProfile,
  type AccountProfile,
} from '../services/mockAccountService';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export function ProfileScreen() {
  const { logout } = useAuth();
  const [profile, setProfile] = useState(getAccountProfile);
  const [preferences, setPreferences] = useState(getNotificationPreferences);
  const [message, setMessage] = useState('');

  const updateField = (field: keyof AccountProfile, value: string) => {
    setProfile((current) => ({ ...current, [field]: value }));
    setMessage('');
  };

  const saveProfile = () => {
    const result = updateAccountProfile(profile);
    if (!result.success) {
      setMessage(result.message);
      return;
    }

    setProfile(result.profile);
    setMessage('Profile saved for this demo session.');
  };

  const togglePreference = (
    preference: 'parcelUpdates' | 'deliveryReminders',
    enabled: boolean,
  ) => {
    setNotificationPreference(preference, enabled);
    setPreferences((current) => ({ ...current, [preference]: enabled }));
  };

  const signOut = async () => {
    try {
      await logout();
      router.replace('/welcome');
    } catch {
      Alert.alert('Sign out failed', 'Your session could not be cleared. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons color={colors.ink} name="arrow-left" size={22} />
        </Pressable>
        <Text style={styles.headerTitle}>Your profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {profile.fullName
                .split(' ')
                .filter(Boolean)
                .map((part) => part[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>
          <Text style={styles.profileName}>{profile.fullName}</Text>
          <Text style={styles.profileEmail}>{profile.email}</Text>
          <Text style={styles.demoLabel}>DEMO PROFILE · SESSION ONLY</Text>
        </View>

        <Text style={styles.sectionTitle}>Personal information</Text>
        <View style={styles.card}>
          <ProfileField
            label="Full name"
            onChangeText={(value) => updateField('fullName', value)}
            value={profile.fullName}
          />
          <ProfileField
            autoCapitalize="none"
            keyboardType="email-address"
            label="Email address"
            onChangeText={(value) => updateField('email', value)}
            value={profile.email}
          />
          <ProfileField
            keyboardType="phone-pad"
            label="Contact number"
            onChangeText={(value) => updateField('phone', value)}
            value={profile.phone}
          />
          <ProfileField
            label="Saved delivery address"
            onChangeText={(value) => updateField('deliveryAddress', value)}
            value={profile.deliveryAddress}
          />
          {message ? (
            <Text style={[styles.message, message.startsWith('Profile saved') && styles.successMessage]}>
              {message}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            onPress={saveProfile}
            style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
          >
            <Text style={styles.saveButtonText}>Save changes</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Notification preferences</Text>
        <View style={styles.card}>
          <PreferenceRow
            description="Updates when a parcel changes status"
            enabled={preferences.parcelUpdates}
            label="Parcel status updates"
            onValueChange={(value) => togglePreference('parcelUpdates', value)}
          />
          <View style={styles.divider} />
          <PreferenceRow
            description="Reminders before a booked delivery"
            enabled={preferences.deliveryReminders}
            label="Delivery reminders"
            onValueChange={(value) => togglePreference('deliveryReminders', value)}
          />
          <Text style={styles.preferenceNote}>
            These demo preferences are local only. Push notifications are not configured.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() =>
            Alert.alert(
              'Help and support',
              'For this demo, contact support@slotly.app. Email support integration is not configured.',
            )
          }
          style={styles.linkRow}
        >
          <MaterialCommunityIcons color={colors.purple} name="help-circle-outline" size={21} />
          <Text style={styles.linkText}>Help and support</Text>
          <MaterialCommunityIcons color={colors.muted} name="chevron-right" size={20} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={signOut}
          style={styles.signOutButton}
        >
          <MaterialCommunityIcons color="#C94B5C" name="logout" size={19} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ProfileField({
  autoCapitalize = 'words',
  keyboardType = 'default',
  label,
  onChangeText,
  value,
}: {
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  label: string;
  onChangeText: (value: string) => void;
  value: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        onChangeText={onChangeText}
        style={styles.input}
        value={value}
      />
    </View>
  );
}

function PreferenceRow({
  description,
  enabled,
  label,
  onValueChange,
}: {
  description: string;
  enabled: boolean;
  label: string;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.preferenceRow}>
      <View style={styles.preferenceCopy}>
        <Text style={styles.preferenceTitle}>{label}</Text>
        <Text style={styles.preferenceDescription}>{description}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        onValueChange={onValueChange}
        value={enabled}
        trackColor={{ false: colors.border, true: colors.purpleLight }}
        thumbColor={enabled ? colors.purple : colors.white}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 20 },
  header: { alignItems: 'center', flexDirection: 'row', paddingTop: 16 },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 21,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  headerTitle: { color: colors.ink, flex: 1, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  headerSpacer: { width: 42 },
  content: { paddingBottom: 32 },
  profileHero: { alignItems: 'center', paddingBottom: 21, paddingTop: 25 },
  avatar: { alignItems: 'center', backgroundColor: colors.navy, borderRadius: 34, height: 68, justifyContent: 'center', width: 68 },
  avatarText: { color: colors.white, fontSize: 19, fontWeight: '800' },
  profileName: { color: colors.ink, fontSize: 19, fontWeight: '800', marginTop: 12 },
  profileEmail: { color: colors.muted, fontSize: 12, marginTop: 4 },
  demoLabel: { color: colors.purple, fontSize: 9, fontWeight: '800', letterSpacing: 1, marginTop: 9 },
  sectionTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginBottom: 9, marginTop: 14 },
  card: { backgroundColor: colors.white, borderRadius: 18, padding: 15 },
  field: { marginBottom: 11 },
  fieldLabel: { color: colors.muted, fontSize: 10, fontWeight: '700', marginBottom: 5 },
  input: { borderColor: colors.border, borderRadius: 11, borderWidth: 1, color: colors.ink, fontSize: 13, minHeight: 43, paddingHorizontal: 11 },
  message: { color: '#C94B5C', fontSize: 11, lineHeight: 16, marginBottom: 10 },
  successMessage: { color: colors.success },
  saveButton: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 12, marginTop: 3, minHeight: 43, justifyContent: 'center' },
  saveButtonText: { color: colors.purple, fontSize: 12, fontWeight: '800' },
  pressed: { opacity: 0.78 },
  preferenceRow: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: 57 },
  preferenceCopy: { flex: 1 },
  preferenceTitle: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  preferenceDescription: { color: colors.muted, fontSize: 10, marginTop: 3 },
  divider: { backgroundColor: colors.border, height: 1, marginVertical: 5 },
  preferenceNote: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 8 },
  linkRow: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 15, flexDirection: 'row', gap: 10, marginTop: 16, padding: 15 },
  linkText: { color: colors.ink, flex: 1, fontSize: 13, fontWeight: '700' },
  signOutButton: { alignItems: 'center', alignSelf: 'center', flexDirection: 'row', gap: 7, marginTop: 20, padding: 10 },
  signOutText: { color: '#C94B5C', fontSize: 12, fontWeight: '800' },
});
