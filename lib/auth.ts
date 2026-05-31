import { supabase } from './supabase';

// Routing states the app can be in, in priority order.
// The root layout maps each to a destination.
//
// Why a single function:
//   - Same logic is needed on app launch AND on auth state change AND
//     after consent/onboarding writes. Centralizing it prevents drift
//     where (say) onboarding forgets to re-check consent.
//   - The 14세 미만 gate (PIPA §22조의2) is enforced at the onboarding
//     write site, not here — by the time we have a non-empty profile.name
//     we've already passed the age check during onboarding.
export type AuthRoute =
  | 'signup'      // unauthenticated → go to /signup/phone
  | 'consent'     // authenticated, no consent → /consent
  | 'onboarding'  // authenticated, consent done, profile incomplete → /onboarding
  | 'tabs';       // authenticated, consent done, profile complete → /(tabs)

// Profile-completeness signal: an empty name is the trigger placeholder
// from supabase/migrations/0002_profile_trigger.sql. Once the user
// completes onboarding, name is non-empty.
function isProfileComplete(name: string | null | undefined): boolean {
  return name !== null && name !== undefined && name.trim().length > 0;
}

export type ProfileSnapshot = {
  name: string;
  consented_at: string | null;
} | null;

// Fetch the current user's profile (RLS scopes to auth.uid()).
// Returns null if not authenticated.
export async function fetchProfileSnapshot(): Promise<ProfileSnapshot> {
  const { data: userData } = await supabase.auth.getUser();
  if (userData.user === null) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('name, consented_at')
    .eq('id', userData.user.id)
    .maybeSingle();

  if (error !== null || data === null) return null;
  return { name: data.name, consented_at: data.consented_at };
}

export function resolveRoute(
  hasSession: boolean,
  profile: ProfileSnapshot,
): AuthRoute {
  if (!hasSession) return 'signup';
  // Trigger inserted a row but profile may not yet be readable due to
  // RLS / replication lag. Treat missing profile as "incomplete onboarding"
  // rather than "consented" — safer fail-closed for consent gating.
  if (profile === null) return 'consent';
  if (profile.consented_at === null) return 'consent';
  if (!isProfileComplete(profile.name)) return 'onboarding';
  return 'tabs';
}

// Convenience for the root layout: returns the resolved route based on
// the current session + profile state. Used on initial mount and from
// onAuthStateChange callbacks.
export async function resolveCurrentRoute(): Promise<AuthRoute> {
  const { data: sessionData } = await supabase.auth.getSession();
  const hasSession = sessionData.session !== null;
  const profile = hasSession ? await fetchProfileSnapshot() : null;
  return resolveRoute(hasSession, profile);
}

// Convert a UI Korean phone string ("010-1234-5678" or "01012345678")
// to E.164 ("+821012345678"). Supabase OTP requires E.164.
// Returns null if the input doesn't look like a Korean mobile.
export function toE164Korean(rawInput: string): string | null {
  const digits = rawInput.replace(/[^0-9]/g, '');
  // Accept 010XXXXXXXX (11 digits) or 01XXXXXXXXX (10–11 digits, older formats).
  if (digits.length < 10 || digits.length > 11) return null;
  if (!digits.startsWith('01')) return null;
  // Strip leading 0, prepend +82.
  return `+82${digits.slice(1)}`;
}

// Compute age in years from a YYYY-MM-DD birthdate string.
// Returns null if the string is not a valid date.
// Used to enforce the under-14 PIPA §22조의2 gate at onboarding.
export function ageFromDateOfBirth(dateOfBirth: string): number | null {
  // Strict YYYY-MM-DD shape — protects against ambiguous inputs.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return null;
  const [y, m, d] = dateOfBirth.split('-').map((s) => Number(s));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return null;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dob = new Date(y, m - 1, d);
  // Reject inputs that JS silently normalized (e.g. Feb 31 → Mar 3).
  if (
    dob.getFullYear() !== y ||
    dob.getMonth() !== m - 1 ||
    dob.getDate() !== d
  ) {
    return null;
  }
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const monthDiff = now.getMonth() - dob.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && now.getDate() < dob.getDate())
  ) {
    age -= 1;
  }
  return age;
}
