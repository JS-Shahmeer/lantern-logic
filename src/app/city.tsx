/** Night city: the meta progress screen. One window per solved puzzle, plus player stats. */
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useGame } from '../state';
import { NightCity } from '../ui/components/NightCity';
import { Screen } from '../ui/components/Screen';
import { colors } from '../ui/theme';

export default function City() {
  const progress = useGame((s) => s.progress);
  const stats = [
    { label: 'Puzzles solved', value: String(progress.solvedCount) },
    { label: 'Current level', value: String(progress.currentLevel) },
    { label: 'Daily streak', value: `${progress.dailyStreak} day${progress.dailyStreak === 1 ? '' : 's'}` },
  ];
  return (
    <Screen title="Night city">
      <ScrollView contentContainerStyle={styles.page}>
        <NightCity solved={progress.solvedCount} />
        <View style={styles.stats}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <Text style={styles.value}>{s.value}</Text>
              <Text style={styles.label}>{s.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 24, paddingBottom: 40 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: colors.panel, borderRadius: 14, padding: 14, alignItems: 'center' },
  value: { color: colors.goldLight, fontSize: 24, fontWeight: '800' },
  label: { color: colors.muted, fontSize: 13, marginTop: 2, textAlign: 'center' },
});
