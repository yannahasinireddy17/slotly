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
import { addDemoParcel } from '../services/mockParcelService';
import { colors } from '../theme/colors';

export function AddParcelScreen() {
  const [trackingId, setTrackingId] = useState('');
  const [courier, setCourier] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    const result = addDemoParcel(trackingId, courier, description);
    if (!result.success) {
      setError(result.message);
      return;
    }

    router.replace({
      pathname: '/parcel/[trackingId]',
      params: { trackingId: result.parcel.id },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboard}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <MaterialCommunityIcons color={colors.ink} name="arrow-left" size={22} />
          </Pressable>
          <Text style={styles.headerTitle}>Add a parcel</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroIcon}>
            <MaterialCommunityIcons color={colors.purple} name="barcode-scan" size={27} />
          </View>
          <Text style={styles.title}>Keep every delivery in one place.</Text>
          <Text style={styles.description}>
            Add the tracking ID to look up a parcel in the local demo catalog.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Tracking ID</Text>
            <TextInput
              autoCapitalize="characters"
              onChangeText={(value) => {
                setTrackingId(value);
                setError('');
              }}
              placeholder="SLY-9021-776"
              placeholderTextColor="#A0A3B4"
              style={styles.input}
              value={trackingId}
            />

            <Text style={styles.label}>Courier partner (optional)</Text>
            <TextInput
              autoCapitalize="words"
              onChangeText={setCourier}
              placeholder="SwiftShip Logistics"
              placeholderTextColor="#A0A3B4"
              style={styles.input}
              value={courier}
            />

            <Text style={styles.label}>Description (optional)</Text>
            <TextInput
              onChangeText={setDescription}
              placeholder="What’s inside?"
              placeholderTextColor="#A0A3B4"
              style={styles.input}
              value={description}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PrimaryButton icon="plus" label="Find and add parcel" onPress={submit} />
          </View>

          <View style={styles.demoNote}>
            <MaterialCommunityIcons color={colors.purple} name="information-outline" size={19} />
            <Text style={styles.demoNoteText}>
              Demo lookup ID: SLY-9021-776. Other IDs are rejected because live courier
              integrations are not configured.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1 },
  keyboard: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16 },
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
  content: { padding: 24, paddingBottom: 36 },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.lavender,
    borderRadius: 17,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  title: { color: colors.ink, fontSize: 28, fontWeight: '800', letterSpacing: -0.5, lineHeight: 34, marginTop: 20 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8 },
  form: { backgroundColor: colors.white, borderRadius: 20, marginTop: 25, padding: 17 },
  label: { color: colors.ink, fontSize: 12, fontWeight: '700', marginBottom: 7, marginTop: 12 },
  input: {
    borderColor: colors.border,
    borderRadius: 13,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 14,
    minHeight: 50,
    paddingHorizontal: 13,
  },
  error: { color: '#C94B5C', fontSize: 12, lineHeight: 17, marginBottom: 12, marginTop: 10 },
  demoNote: {
    alignItems: 'flex-start',
    backgroundColor: colors.lavender,
    borderRadius: 14,
    flexDirection: 'row',
    gap: 9,
    marginTop: 16,
    padding: 13,
  },
  demoNoteText: { color: colors.ink, flex: 1, fontSize: 11, lineHeight: 17 },
});
