import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect } from 'react';

import { AuthProvider, useAuth } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthProvider>
        <ProtectedNavigation />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function ProtectedNavigation() {
  const router = useRouter();
  const navigationState = useRootNavigationState();
  const segments = useSegments();
  const { isAuthenticated, isLoading, role } = useAuth();

  useEffect(() => {
    if (isLoading || !navigationState?.key) {
      return;
    }

    const route = segments[0] ?? 'index';
    const publicRoutes = new Set(['welcome', 'role-selection', 'auth']);
    const isPublicRoute = publicRoutes.has(route);
    const isRoleProtectedRoute =
      (route === 'agent' && role !== 'DELIVERY_AGENT') ||
      (route === 'admin' && role !== 'ADMIN');

    if (!isAuthenticated) {
      if (!isPublicRoute) {
        router.replace('/welcome');
      }
      return;
    }

    if (isRoleProtectedRoute) {
      router.replace(role === 'DELIVERY_AGENT' ? '/agent' : role === 'ADMIN' ? '/admin' : '/home');
      return;
    }

    if (isPublicRoute) {
      router.replace(role === 'DELIVERY_AGENT' ? '/agent' : role === 'ADMIN' ? '/admin' : '/home');
    }
  }, [isAuthenticated, isLoading, navigationState?.key, role, router, segments]);

  return <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />;
}
