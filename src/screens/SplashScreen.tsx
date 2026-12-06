import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';

export function SplashScreen() {
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.82));
  const [glow] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { duration: 650, easing: Easing.out(Easing.cubic), toValue: 1, useNativeDriver: true }),
      Animated.spring(scale, { bounciness: 8, speed: 10, toValue: 1, useNativeDriver: true }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { duration: 1100, easing: Easing.inOut(Easing.ease), toValue: 0.9, useNativeDriver: true }),
          Animated.timing(glow, { duration: 1100, easing: Easing.inOut(Easing.ease), toValue: 0.4, useNativeDriver: true }),
        ]),
      ),
    ]).start();

    const timer = setTimeout(() => router.replace('/welcome'), 1900);
    return () => clearTimeout(timer);
  }, [glow, opacity, scale]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.brandGroup, { opacity, transform: [{ scale }] }]}>
          <Animated.View style={[styles.logoHalo, { opacity: glow }]} />
          <View style={styles.logo}>
            <MaterialCommunityIcons color={colors.white} name="package-variant-closed" size={44} />
          </View>
          <Text style={styles.brand}>slotly</Text>
          <Text style={styles.tagline}>Your Parcel. Your Schedule.</Text>
        </Animated.View>
        <Text style={styles.loading}>MAKING DELIVERIES EASIER</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.navy, flex: 1 },
  safeArea: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  brandGroup: { alignItems: 'center' },
  logoHalo: {
    backgroundColor: colors.purple,
    borderRadius: 86,
    height: 172,
    opacity: 0.5,
    position: 'absolute',
    width: 172,
  },
  logo: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 27,
    borderWidth: 1,
    height: 92,
    justifyContent: 'center',
    width: 92,
  },
  brand: { color: colors.white, fontSize: 44, fontWeight: '800', letterSpacing: -2, marginTop: 28 },
  tagline: { color: colors.purpleLight, fontSize: 14, fontWeight: '600', letterSpacing: 0.3, marginTop: 8 },
  loading: { bottom: 30, color: '#747B9F', fontSize: 10, fontWeight: '800', letterSpacing: 2, position: 'absolute' },
});
