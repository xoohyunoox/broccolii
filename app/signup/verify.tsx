import { useState, useEffect, useRef } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import {
  friendlyError,
  classifySupabaseError,
  type FriendlyErrorKey,
} from '../../lib/errors';
import { colors } from '../../theme/colors';
import { fonts, fontSizes } from '../../theme/typography';

// Korean OTP verification screen.
// On success the root layout's onAuthStateChange listener will route
// the user to /consent automatically — no router.replace here.

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'error'; key: FriendlyErrorKey };

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const phoneStr = typeof phone === 'string' ? phone : '';

  const [code, setCode] = useState<string>('');
  const [state, setState] = useState<SubmitState>({ status: 'idle' });
  const [secondsLeft, setSecondsLeft] = useState<number>(RESEND_COOLDOWN_SECONDS);
  const inputRef = useRef<TextInput>(null);

  const isValid = code.length === 6 && /^\d{6}$/.test(code);
  const isSubmitting = state.status === 'submitting';
  const canSubmit = isValid && !isSubmitting && phoneStr.length > 0;

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  useEffect(() => {
    // Slight delay so the keyboard pops cleanly after the navigation
    // transition finishes — feels less jumpy on elderly devices.
    const t = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit) return;
    setState({ status: 'submitting' });

    const { error } = await supabase.auth.verifyOtp({
      phone: phoneStr,
      token: code,
      type: 'sms',
    });

    if (error !== null) {
      const key = classifySupabaseError(error.message);
      setState({
        status: 'error',
        key: key === 'unknown' ? 'invalid_otp' : key,
      });
      return;
    }

    // Auth state change listener in root layout will navigate us forward.
    setState({ status: 'idle' });
  };

  const handleResend = async (): Promise<void> => {
    if (secondsLeft > 0 || phoneStr.length === 0) return;
    setState({ status: 'submitting' });

    const { error } = await supabase.auth.signInWithOtp({ phone: phoneStr });

    if (error !== null) {
      const key = classifySupabaseError(error.message);
      setState({
        status: 'error',
        key: key === 'unknown' ? 'otp_send_failed' : key,
      });
      return;
    }

    setSecondsLeft(RESEND_COOLDOWN_SECONDS);
    setState({ status: 'idle' });
  };

  const handleBack = (): void => {
    router.back();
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
          <Text style={styles.title}>인증번호를 입력해주세요</Text>
          <Text style={styles.subtitle}>
            방금 보내드린 6자리 숫자를 입력해주세요.
          </Text>

          <View style={styles.fieldGroup}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={code}
              onChangeText={(t) =>
                setCode(t.replace(/[^0-9]/g, '').slice(0, 6))
              }
              placeholder="000000"
              placeholderTextColor={colors.textDisabled}
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="done"
              accessibilityLabel="인증번호 6자리 입력"
            />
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
            accessibilityLabel="확인"
            accessibilityState={{ disabled: !canSubmit }}
          >
            <Text style={styles.submitText}>
              {isSubmitting ? '확인 중…' : '확인'}
            </Text>
          </Pressable>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="전화번호 다시 입력하기"
              style={({ pressed }) => [styles.linkButton, pressed && styles.linkPressed]}
            >
              <Text style={styles.linkText}>번호 다시 입력</Text>
            </Pressable>

            <Pressable
              onPress={handleResend}
              disabled={secondsLeft > 0 || isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="인증번호 다시 받기"
              style={({ pressed }) => [
                styles.linkButton,
                (secondsLeft > 0 || isSubmitting) && styles.linkDisabled,
                pressed && secondsLeft === 0 && styles.linkPressed,
              ]}
            >
              <Text style={styles.linkText}>
                {secondsLeft > 0
                  ? `다시 받기 (${secondsLeft}초)`
                  : '인증번호 다시 받기'}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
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
  input: {
    fontFamily: fonts.bold,
    fontSize: 32,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 20,
    paddingVertical: 18,
    minHeight: 72,
    textAlign: 'center',
    letterSpacing: 8,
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
  },
  submitButtonDisabled: { backgroundColor: colors.textDisabled },
  submitButtonPressed: { backgroundColor: colors.primaryLight },
  submitText: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.surface,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  linkButton: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
  linkPressed: { opacity: 0.6 },
  linkDisabled: { opacity: 0.5 },
  linkText: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.primary,
  },
});
