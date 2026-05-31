import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { fonts, fontSizes } from '../../theme/typography';

// Family / children's health management is on the roadmap (PRD §6.5) but
// the live API for children's data is deferred to v1.3 (PRD §13). This
// screen is hidden from the tab bar (see _layout.tsx href: null) but kept
// in the route table so a future build can re-enable it with one line.
// If a user reaches it via deep-link, show a warm coming-soon message —
// never a blank screen.

export default function FamilyScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <Text style={styles.emoji}>🥦</Text>
        <Text style={styles.title}>가족 기능은 곧 만나요</Text>
        <Text style={styles.body}>
          자녀의 건강 기록을 함께 관리할 수 있는 기능을 준비하고 있어요.{'\n'}
          조금만 기다려주세요.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: fontSizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});
