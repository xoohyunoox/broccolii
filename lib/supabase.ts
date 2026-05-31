import 'react-native-url-polyfill/auto';
import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';
import { Database } from './types/database';

// Fail-fast env guard. Better a clear startup error than a cryptic
// runtime failure when the first network call goes to "undefined".
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (supabaseUrl === undefined || supabaseUrl.length === 0) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_URL is not set. Copy .env.example to .env and add your Supabase project URL.',
  );
}
if (supabaseAnonKey === undefined || supabaseAnonKey.length === 0) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_ANON_KEY is not set. Copy .env.example to .env and add your Supabase anon key.',
  );
}

// expo-secure-store adapter: session JWT is a credential gating 민감정보 —
// must be encrypted at rest, not stored in plaintext AsyncStorage.
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
