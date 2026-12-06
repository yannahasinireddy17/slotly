import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components/PrimaryButton';
import { colors } from '../theme/colors';

export function WelcomeScreen() {
  return (
    <LinearGradient colors={[colors.navy, '#1D2450']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.topRow}>
          <View style={styles.logoMark}>
            <MaterialCommunityIcons color={colors.white} name="package-variant-closed" size={25} />
          </View>
          <Text style={styles.brand}>slotly</Text>
        </View>

        <View style={styles.illustration}>
          <View style={styles.orbitLarge} />
          <View style={styles.orbitSmall} />
          <View style={styles.package}>
            <MaterialCommunityIcons color={colors.purpleLight} name="package-variant" size={90} />
          </View>
          <View style={styles.sparkleOne}>
            <MaterialCommunityIcons color={colors.purpleLight} name="star-four-points" size={23} />
          </View>
          <View style={styles.sparkleTwo}>
            <MaterialCommunityIcons color="#D9D3FF" name="star-four-points" size={14} />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.eyebrow}>YOUR PARCEL. YOUR SCHEDULE.</Text>
          <Text style={styles.heading}>Every delivery,{"\n"}right on time.</Text>
          <Text style={styles.description}>
            Take control of your deliveries. Choose a time that works for you and never miss a
            parcel again.
          </Text>
          <PrimaryButton
            icon="arrow-right"
            label="Get started"
            onPress={() => router.push('/role-selection')}
          />
          <Text style={styles.footer}>Simple. Flexible. Slotly.</Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: 24 },
  topRow: { alignItems: 'center', flexDirection: 'row', gap: 10, paddingTop: 16 },
  logoMark: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 12,
    height: 43,
    justifyContent: 'center',
    width: 43,
  },
  brand: { color: colors.white, fontSize: 25, fontWeight: '800', letterSpacing: -1 },
  illustration: { alignItems: 'center', flex: 1, justifyContent: 'center', minHeight: 300 },
  orbitLarge: {
    borderColor: 'rgba(168,149,255,0.22)',
    borderRadius: 150,
    borderWidth: 1,
    height: 270,
    position: 'absolute',
    transform: [{ rotate: '-22deg' }],
    width: 175,
  },
  orbitSmall: {
    borderColor: 'rgba(168,149,255,0.18)',
    borderRadius: 100,
    borderWidth: 1,
    height: 180,
    position: 'absolute',
    transform: [{ rotate: '32deg' }],
    width: 260,
  },
  package: {
    alignItems: 'center',
    backgroundColor: 'rgba(124,92,252,0.18)',
    borderColor: 'rgba(168,149,255,0.5)',
    borderRadius: 40,
    borderWidth: 1,
    height: 150,
    justifyContent: 'center',
    width: 150,
  },
  sparkleOne: { position: 'absolute', right: 48, top: 38 },
  sparkleTwo: { bottom: 56, left: 44, position: 'absolute' },
  content: { paddingBottom: 12 },
  eyebrow: { color: colors.purpleLight, fontSize: 12, fontWeight: '800', letterSpacing: 2 },
  heading: {
    color: colors.white,
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.5,
    lineHeight: 45,
    marginTop: 12,
  },
  description: { color: '#B8BCD3', fontSize: 16, lineHeight: 25, marginBottom: 28, marginTop: 16 },
  footer: { color: '#747B9F', fontSize: 12, marginTop: 18, textAlign: 'center' },
});
