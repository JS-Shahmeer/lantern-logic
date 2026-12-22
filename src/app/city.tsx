/** Night city: the meta progress screen. One window per solved puzzle, plus player stats. */
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useGame } from '../state';
import { Card } from '../ui/components/Card';
import { Floating } from '../ui/components/Floating';
import { Icon } from '../ui/components/Icon';
import { NightCity } from '../ui/components/NightCity';
import { Screen } from '../ui/components/Screen';
import { IconName } from '../ui/icons';
import { colors, fonts } from '../ui/theme';

export default function City() {
  const progress = useGame((s) => s.progress);
  const stats: { icon: IconName; label: string; value: string }[] = [
    { icon: 'trophy', label: 'Solved', value: String(progress.solvedCount) },
    { icon: 'star', label: 'Level', value: String(progress.currentLevel) },
    { icon: 'fire', label: 'Day streak', value: String(progress.dailyStreak) },
  ];
  return (
    <Screen title="Night city" moon>
      <ScrollView contentContainerStyle={styles.page}>
        <Card>
          <NightCity solved={progress.solvedCount} />
        </Card>
        <View style={styles.stats}>
          {stats.map((s, k) => (
            <Card key={s.label} style={styles.stat}>
              <Floating bob={4} sway={6} duration={1600 + k * 300}>
                <Icon name={s.icon} variant="badge" size={46} />
              </Floating>
              <Text style={styles.value}>{s.value}</Text>
              <Text style={styles.label}>{s.label}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 16, paddingBottom: 40 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 14, paddingHorizontal: 6 },
  value: { color: colors.goldLight, fontSize: 28, fontFamily: fonts.title },
  label: { color: colors.muted, fontSize: 13, fontFamily: fonts.body, textAlign: 'center' },
});
