import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { ageFromDateOfBirth } from '../../lib/auth';
import { friendlyError, type FriendlyErrorKey } from '../../lib/errors';
import type { BiologicalSex } from '../../lib/types/database';
import { colors } from '../../theme/colors';
import { fonts, fontSizes } from '../../theme/typography';

// Onboarding: 3 fields per PRD §6.1 — name, DOB, sex.
// Date picker UX is non-trivial in RN; for MVP we use a TextInput with
// soft auto-format YYYY-MM-DD and strict validation. We can swap to a
// native picker later without changing the schema.
// PRD §3 says under-19 are managed profiles (not direct users); PIPA
// §22조의2 requires verified parental consent for under-14. We gate at
// AGE_FLOOR=14 — anyone under 14 cannot self-onboard.

const AGE_FLOOR = 14;

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'underage' }
  | { status: 'error'; key: FriendlyErrorKey };

function formatDob(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '').slice(0, 8);
  if (digits.length <= 4) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6)}`;
}

export default function OnboardingScreen() {
  const router = useRouter();
  const [name, setName] = useState<string>('');
  const [dob, setDob] = useState<string>('');
  const [sex, setSex] = useState<BiologicalSex | null>(null);
  const [state, setState] = useState<SubmitState>({ status: 'idle' });

  const age = ageFromDateOfBirth(dob);
  const isDobValid = age !== null;
  const isFormValid =
    name.trim().length > 0 && isDobValid && sex !== null;
  const isSubmitting = state.status === 'submitting';
  const canSubmit = isFormValid && !isSubmitting;

  const handleSubmit = async (): Promise<void> => {
    if (!canSubmit || age === null || sex === null) return;

    if (age < AGE_FLOOR) {
      setState({ status: 'underage' });
      return;
    }

    setState({ status: 'submitting' });

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError !== null || userData.user === null) {
      setState({ status: 'error', key: 'session_missing' });
      return;
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        name: name.trim(),
        date_of_birth: dob,
        sex,
      })
      .eq('id', userData.user.id);

    if (updateError !== null) {
      setState({ status: 'error', key: 'profile_save_failed' });
      return;
    }

    router.replace('/(tabs)');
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
          <Text style={styles.title}>브로콜리에 오신 걸 환영해요 🥦</Text>
          <Text style={styles.subtitle}>
            맞춤 안내를 드리기 위해 잠시 몇 가지만 알려주세요.
          </Text>

          {/* Name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>이름</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="이름을 입력해주세요"
              placeholderTextColor={colors.textDisabled}
              maxLength={30}
              returnKeyType="next"
              accessibilityLabel="이름 입력"
            />
          </View>

          {/* DOB */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>생년월일</Text>
            <TextInput
              style={styles.input}
              value={dob}
              onChangeText={(t) => setDob(formatDob(t))}
              placeholder="1960-01-01"
              placeholderTextColor={colors.textDisabled}
              keyboardType="number-pad"
              maxLength={10}
              returnKeyType="next"
              accessibilityLabel="생년월일 입력. 8자리 숫자로 입력해주세요."
            />
            <Text style={styles.helper}>예: 1960-01-01</Text>
          </View>

          {/* Sex */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>성별</Text>
            <View style={styles.segmentRow}>
              {(['male', 'female'] as const).map((opt) => {
                const isSelected = opt === sex;
                const label = opt === 'male' ? '남' : '여';
                return (
                  <Pressable
                    key={opt}
                    onPress={() => setSex(opt)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={label}
                    style={({ pressed }) => [
                      styles.segment,
                      isSelected && styles.segmentSelected,
                      pressed && styles.segmentPressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentLabel,
                        isSelected && styles.segmentLabelSelected,
                      ]}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {state.status === 'underage' ? (
            <View style={styles.warnBox}>
              <Text style={styles.warnTitle}>잠시만요</Text>
              <Text style={styles.warnBody}>
                브로콜리는 만 {AGE_FLOOR}세 이상 사용자를 위한 앱이에요.{'\n'}
                자녀의 건강 기록은 부모님 계정에서 별도로 관리할 수 있어요.
              </Text>
            </View>
          ) : null}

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
            accessibilityLabel="시작하기"
            accessibilityState={{ disabled: !canSubmit }}
          >
            <Text style={styles.submitText}>
              {isSubmitting ? '저장 중…' : '시작하기'}
            </Text>
          </Pressable>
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
    lineHeight: 40,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginBottom: 36,
    lineHeight: 24,
  },
  fieldGroup: { marginBottom: 24 },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  input: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.lg,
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
    marginTop: 6,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 12,
  },
  segment: {
    flex: 1,
    minHeight: 64,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentSelected: {
    backgroundColor: colors.primarySurface,
    borderColor: colors.primary,
  },
  segmentPressed: { opacity: 0.7 },
  segmentLabel: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.lg,
    color: colors.textSecondary,
  },
  segmentLabelSelected: {
    fontFamily: fonts.bold,
    color: colors.primary,
  },
  warnBox: {
    backgroundColor: '#FFF7F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.warning,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
  },
  warnTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  warnBody: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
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
  submitButtonDisabled: { backgroundColor: colors.textDisabled },
  submitButtonPressed: { backgroundColor: colors.primaryLight },
  submitText: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.surface,
  },
});
