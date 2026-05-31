import { useEffect, useState, useCallback, useRef } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';
import { resolveCurrentRoute, type AuthRoute } from '../lib/auth';
import { colors } from '../theme/colors';

SplashScreen.preventAutoHideAsync();

// Map a resolved AuthRoute to the Expo Router path the user should land on.
const ROUTE_PATHS: Record<AuthRoute, string> = {
  signup: '/signup/phone',
  consent: '/consent',
  onboarding: '/onboarding',
  tabs: '/(tabs)',
};

// The top-level segment we'd expect to see for each route, used to detect
// "user is already in the right place — don't redirect" and avoid loops.
const ROUTE_SEGMENT: Record<AuthRoute, string> = {
  signup: 'signup',
  consent: 'consent',
  onboarding: 'onboarding',
  tabs: '(tabs)',
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    'Pretendard-Regular': require('../assets/fonts/Pretendard-Regular.otf'),
    'Pretendard-Bold': require('../assets/fonts/Pretendard-Bold.otf'),
  });

  const [authReady, setAuthReady] = useState<boolean>(false);
  const router = useRouter();
  const segments = useSegments();
  // Latest segments captured for use inside async callbacks without
  // re-subscribing the auth listener on every navigation.
  const segmentsRef = useRef(segments);
  segmentsRef.current = segments;

  const routeTo = useCallback(
    async (): Promise<void> => {
      const target = await resolveCurrentRoute();
      const expectedSegment = ROUTE_SEGMENT[target];
      const currentTop = segmentsRef.current[0];
      if (currentTop === expectedSegment) return; // already there
      router.replace(ROUTE_PATHS[target] as never);
    },
    [router],
  );

  // Initial routing decision once on mount.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await routeTo();
      if (!cancelled) setAuthReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [routeTo]);

  // Live updates: SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED etc. all flow
  // through the same resolver so we can't drift out of sync with state.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void routeTo();
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [routeTo]);

  useEffect(() => {
    if ((fontsLoaded || fontError) && authReady) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError, authReady]);

  if ((!fontsLoaded && !fontError) || !authReady) {
    // Splash is still visible; this fallback handles the brief window
    // after hideAsync resolves but before the first route renders.
    return (
      <View style={styles.splash}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="consent" />
      <Stack.Screen name="onboarding" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
