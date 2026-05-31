// User-facing Korean error strings.
// Voice: warm, never alarming (PRD §5.1 — "nudge, don't alarm").
// We never surface raw Supabase / network error strings to elderly users —
// they're confusing in English and clinical in tone.
//
// Usage:
//   import { friendlyError } from '@/lib/errors';
//   Alert.alert('잠시만요', friendlyError(error));

export type FriendlyErrorKey =
  | 'network_error'
  | 'invalid_phone'
  | 'invalid_otp'
  | 'otp_expired'
  | 'otp_send_failed'
  | 'session_missing'
  | 'profile_load_failed'
  | 'profile_save_failed'
  | 'consent_save_failed'
  | 'log_save_failed'
  | 'unknown';

export const FRIENDLY_ERROR_MESSAGES: Record<FriendlyErrorKey, string> = {
  network_error: '인터넷 연결이 잠시 불안정해요. 잠시 후 다시 시도해주세요.',
  invalid_phone: '전화번호를 다시 확인해주세요. (예: 010-1234-5678)',
  invalid_otp: '인증번호가 일치하지 않아요. 다시 확인해주세요.',
  otp_expired: '인증번호 유효시간이 지났어요. 다시 받아주세요.',
  otp_send_failed: '인증번호를 보내지 못했어요. 잠시 후 다시 시도해주세요.',
  session_missing: '로그인이 필요해요. 다시 시작해주세요.',
  profile_load_failed: '정보를 불러오지 못했어요. 잠시 후 다시 시도해주세요.',
  profile_save_failed: '정보를 저장하지 못했어요. 잠시 후 다시 시도해주세요.',
  consent_save_failed: '동의 처리 중 문제가 생겼어요. 다시 시도해주세요.',
  log_save_failed: '기록을 저장하지 못했어요. 잠시 후 다시 시도해주세요.',
  unknown: '잠시 후 다시 시도해주세요.',
};

// Map common low-level error patterns to a friendly key.
// Extend as we observe real failures from Supabase + the network layer.
export function classifySupabaseError(
  message: string | undefined | null,
): FriendlyErrorKey {
  if (message === null || message === undefined || message.length === 0) {
    return 'unknown';
  }
  const lower = message.toLowerCase();
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'network_error';
  }
  if (lower.includes('invalid otp') || lower.includes('token has expired')) {
    return 'otp_expired';
  }
  if (lower.includes('otp') && lower.includes('invalid')) {
    return 'invalid_otp';
  }
  if (lower.includes('phone')) {
    return 'invalid_phone';
  }
  return 'unknown';
}

export function friendlyError(key: FriendlyErrorKey): string {
  return FRIENDLY_ERROR_MESSAGES[key];
}
