import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { toE164Korean } from '../../lib/auth';
import {
  friendlyError,
  classifySupabaseError,
  type FriendlyErrorKey,
} from '../../lib/errors';
import { colors } from '../../theme/colors';
import { fonts, fontSizes } from '../../theme/typography';

// Korean copy on this screen drafted by korean-voice-agent perspective:
// warm, elderly-first, no clinical jargon. PRD §5.1 (nudge not alarm) and §5.2
// (large tap targets, minimal text) are the guides. We never echo back raw
// Supabase error messages — friendlyError() lookup only.

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'error'; key: FriendlyErrorKey };

// Light formatter for elderly readability: 010-1234-5678 as the user types.
function formatKoreanPhone(rawInput: string): string {
  const digits = rawInput.replace(/[^0-9]/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

export default function PhoneScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState<string>('');
  const [state, setState] = useState<SubmitState>({ status: 'idle' });

  const e164 = toE164Korean(phone);
  const isValid = e164 !== null;
  const isSubmitting = state.status === 'submitting';
  const canSubmit = isValid && !isSubmitting;

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit || e164 === null) return;
    setState({ status: 'submitting' });

    const { error } = await supabase.auth.signInWithOtp({ phone: e164 });

    if (error !== null) {
      const key = classifySupabaseError(error.message);
      // If classifier returned 'unknown', use otp_send_failed since
      // we know this call was an OTP send.
      setState({
        status: 'error',
        key: key === 'unknown' ? 'otp_send_failed' : key,
      });
      return;
    }

    // Pass e164 forward via query params so verify.tsx can use it.
    router.push({
      pathname: '/signup/verify',
      params: { phone: e164 },
    });
    setState({ status: 'idle' });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>안녕하세요 🥦</Text>
          <Text style={styles.subtitle}>
            전화번호로 간편하게 시작해요.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>전화번호</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={(t) => setPhone(formatKoreanPhone(t))}
              placeholder="010-1234-5678"
              placeholderTextColor={colors.textDisabled}
              keyboardType="phone-pad"
              autoComplete="tel"
              maxLength={13}
              returnKeyType="done"
              accessibilityLabel="전화번호 입력"
            />
            <Text style={styles.helper}>
              인증번호를 문자로 보내드려요.
            </Text>
          </View>

          {state.status === 'error' ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{friendlyError(state.key)}</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={!canSubmit}
            style={({ pressed }) => [
              styles.submitButton,
              !canSubmit && styles.submitButtonDisabled,
              pressed && canSubmit && styles.submitButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="인증번호 받기"
            accessibilityState={{ disabled: !canSubmit }}
          >
            <Text style={styles.submitText}>
              {isSubmitting ? '보내는 중…' : '인증번호 받기'}
            </Text>
          </Pressable>

          <Text style={styles.footnote}>
            가입을 진행하면 다음 단계에서 건강정보 수집 동의 절차가 시작돼요.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: { flex: 1 },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xxl,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginBottom: 36,
    lineHeight: 24,
  },
  fieldGroup: { marginBottom: 20 },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  input: {
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 16,
    minHeight: 64,
  },
  helper: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 8,
  },
  errorBox: {
    backgroundColor: '#FFF7F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.warning,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: colors.textDisabled,
  },
  submitButtonPressed: {
    backgroundColor: colors.primaryLight,
  },
  submitText: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.surface,
  },
  footnote: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.sm,
    color: colors.textSecondary,
    marginTop: 24,
    lineHeight: 20,
  },
});
