import { useState, type ReactElement } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';
import { friendlyError, type FriendlyErrorKey } from '../../lib/errors';
import { colors } from '../../theme/colors';
import { fonts, fontSizes } from '../../theme/typography';

// 민감정보 동의 화면. 개인정보보호법 제23조에 따라 별도 동의가 필요한 항목을
// 한 화면에 분리된 체크박스로 표시한다.
//
// Three required consents (all 필수, no optional toggles for MVP):
//   1. 개인정보 수집·이용 동의 — name, DOB, sex, phone for auth.
//   2. 민감정보(건강정보) 수집·이용 동의 — glucose / 건강검진. §23 가장 중요.
//   3. 서비스 이용약관 동의 — basic ToS.
//
// On agree: profiles.consented_at = now(). The root layout's onAuthStateChange
// listener won't re-run (consent isn't an auth event), so we navigate
// manually by triggering a re-resolve via auth.refreshSession() — or simpler,
// just push to /onboarding directly; the gate at /(tabs) would catch a
// missed consent if any path were missed.
//
// Lawyer review required before App Store launch (per legal research file).

type SubmitState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'error'; key: FriendlyErrorKey };

export default function ConsentScreen() {
  const router = useRouter();
  const [personalInfo, setPersonalInfo] = useState<boolean>(false);
  const [sensitiveInfo, setSensitiveInfo] = useState<boolean>(false);
  const [terms, setTerms] = useState<boolean>(false);
  const [state, setState] = useState<SubmitState>({ status: 'idle' });

  const allChecked = personalInfo && sensitiveInfo && terms;
  const isSubmitting = state.status === 'submitting';
  const canSubmit = allChecked && !isSubmitting;

  const toggleAll = (): void => {
    const next = !allChecked;
    setPersonalInfo(next);
    setSensitiveInfo(next);
    setTerms(next);
  };

  const handleAgree = async (): Promise<void> => {
    if (!canSubmit) return;
    setState({ status: 'submitting' });

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError !== null || userData.user === null) {
      setState({ status: 'error', key: 'session_missing' });
      return;
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ consented_at: new Date().toISOString() })
      .eq('id', userData.user.id);

    if (updateError !== null) {
      setState({ status: 'error', key: 'consent_save_failed' });
      return;
    }

    router.replace('/onboarding');
  };

  const handleDecline = async (): Promise<void> => {
    // No consent → no app use. Sign out so the auth gate sends them back
    // to /signup/phone with a clean slate.
    await supabase.auth.signOut();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>건강정보 수집 동의</Text>
        <Text style={styles.intro}>
          브로콜리는 사용자의 건강을 함께 지키기 위해 다음 정보를 수집·이용해요.
          이 동의는 「개인정보보호법」 제23조에 따른 민감정보 동의를 포함해요.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardHeader}>수집하는 정보</Text>
          <Text style={styles.cardBody}>
            • 이름, 생년월일, 성별, 전화번호{'\n'}
            • 혈당, 요산 수치 (사용자가 직접 입력){'\n'}
            • 건강검진 결과 (선택, 직접 업로드 또는 연동){'\n'}
            • 자녀(만 19세 미만, 동거) 건강기록 (선택)
          </Text>

          <Text style={styles.cardHeader}>이용 목적</Text>
          <Text style={styles.cardBody}>
            • 건강 추이 시각화와 맞춤 안내 제공{'\n'}
            • 사용자가 자신의 건강을 더 잘 이해하도록 돕는 학습 콘텐츠
          </Text>

          <Text style={styles.cardHeader}>보관 기간</Text>
          <Text style={styles.cardBody}>
            회원 탈퇴 시까지. 사용자가 원하면 언제든 설정에서 모든 데이터를
            삭제할 수 있어요.
          </Text>

          <Text style={styles.cardHeader}>사용자 권리</Text>
          <Text style={styles.cardBody}>
            언제든지 동의를 철회하거나, 자신의 정보를 열람·정정·삭제·처리정지
            요청할 수 있어요.
          </Text>
        </View>

        <Pressable
          onPress={toggleAll}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: allChecked }}
          style={({ pressed }) => [
            styles.allRow,
            pressed && styles.rowPressed,
          ]}
        >
          <View style={[styles.checkbox, allChecked && styles.checkboxChecked]}>
            {allChecked ? <Text style={styles.checkboxMark}>✓</Text> : null}
          </View>
          <Text style={styles.allRowText}>전체 동의</Text>
        </Pressable>

        <View style={styles.divider} />

        <ConsentRow
          checked={personalInfo}
          onToggle={() => setPersonalInfo((v) => !v)}
          label="개인정보 수집·이용 동의"
          required
        />
        <ConsentRow
          checked={sensitiveInfo}
          onToggle={() => setSensitiveInfo((v) => !v)}
          label="민감정보(건강정보) 수집·이용 동의"
          required
        />
        <ConsentRow
          checked={terms}
          onToggle={() => setTerms((v) => !v)}
          label="서비스 이용약관 동의"
          required
        />

        {state.status === 'error' ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{friendlyError(state.key)}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleAgree}
          disabled={!canSubmit}
          style={({ pressed }) => [
            styles.agreeButton,
            !canSubmit && styles.agreeButtonDisabled,
            pressed && canSubmit && styles.agreeButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="동의하고 시작하기"
          accessibilityState={{ disabled: !canSubmit }}
        >
          <Text style={styles.agreeText}>
            {isSubmitting ? '처리 중…' : '동의하고 시작하기'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleDecline}
          accessibilityRole="button"
          accessibilityLabel="동의하지 않음"
          style={({ pressed }) => [
            styles.declineButton,
            pressed && styles.declinePressed,
          ]}
        >
          <Text style={styles.declineText}>동의하지 않음</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function ConsentRow({
  checked,
  onToggle,
  label,
  required,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  required: boolean;
}): ReactElement {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked ? <Text style={styles.checkboxMark}>✓</Text> : null}
      </View>
      <Text style={styles.rowLabel}>
        {label} <Text style={styles.required}>{required ? '(필수)' : ''}</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scroll: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 48,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xxl,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  intro: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: 20,
  },
  card: {
    backgroundColor: colors.primarySurface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
  },
  cardHeader: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    marginBottom: 6,
    marginTop: 10,
  },
  cardBody: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  allRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    minHeight: 56,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  allRowText: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.textPrimary,
    marginLeft: 14,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    minHeight: 56,
  },
  rowPressed: { opacity: 0.6 },
  rowLabel: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    marginLeft: 14,
    flex: 1,
  },
  required: {
    fontFamily: fonts.regular,
    color: colors.textSecondary,
    fontSize: fontSizes.sm,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkboxMark: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.surface,
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: '#FFF7F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.warning,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 16,
  },
  errorText: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  agreeButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  agreeButtonDisabled: { backgroundColor: colors.textDisabled },
  agreeButtonPressed: { backgroundColor: colors.primaryLight },
  agreeText: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.surface,
  },
  declineButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    minHeight: 48,
  },
  declinePressed: { opacity: 0.6 },
  declineText: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});
