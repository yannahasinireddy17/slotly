import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RoleCard } from '../components/RoleCard';
import { setSelectedRole } from '../services/mockRoleService';
import { colors } from '../theme/colors';

export function RoleSelectionScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.step}>01 / 01</Text>
        <Text style={styles.heading}>How will you use{"\n"}Slotly?</Text>
        <Text style={styles.description}>Choose your experience to get started.</Text>
      </View>
      <View style={styles.cards}>
        <RoleCard
          description="Manage your parcels and choose delivery times."
          icon="home-outline"
          onPress={() => {
            setSelectedRole('customer');
            router.push('/auth');
          }}
          title="I’m receiving a parcel"
        />
        <RoleCard
          description="Organize your route and deliver with ease."
          icon="truck-delivery-outline"
          onPress={() => {
            setSelectedRole('delivery-agent');
            router.push('/agent');
          }}
          title="I’m delivering parcels"
        />
      </View>
      <Text style={styles.legal}>You can change your role later in account settings.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 24 },
  header: { paddingTop: 35 },
  step: { color: colors.purple, fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  heading: { color: colors.ink, fontSize: 36, fontWeight: '800', letterSpacing: -1, lineHeight: 41, marginTop: 14 },
  description: { color: colors.muted, fontSize: 16, marginTop: 15 },
  cards: { flex: 1, justifyContent: 'center' },
  legal: { color: colors.muted, fontSize: 12, marginBottom: 20, textAlign: 'center' },
});
