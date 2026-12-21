/** Home: continue the current level, play today's Daily Lantern, browse levels, see the city. */
import { BlurMask, Canvas, Circle, Group } from '@shopify/react-native-skia';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { dayNumber, levelCount } from '../data';
import { useGame } from '../state';
import { Lantern } from '../ui/board/layers';
import { Button } from '../ui/components/Button';
import { Screen } from '../ui/components/Screen';
import { colors } from '../ui/theme';

function Hero() {
  const w = 300;
  const h = 170;
  const lamps = [
    { x: 70, y: 100, s: 70 },
    { x: 150, y: 70, s: 100 },
    { x: 232, y: 108, s: 62 },
  ];
  return (
    <Canvas style={{ width: w, height: h, alignSelf: 'center' }} accessibilityLabel="Three glowing lanterns">
      <Group>
        <Circle cx={150} cy={80} r={90} color={colors.gold} opacity={0.12}>
          <BlurMask blur={40} style="normal" />
        </Circle>
        {lamps.map((l, i) => (
          <Lantern key={i} x={l.x} y={l.y} s={l.s} />
        ))}
      </Group>
    </Canvas>
  );
}

export default function Home() {
  const progress = useGame((s) => s.progress);
  const playedToday = progress.lastDailyDay === dayNumber(new Date());
  const total = levelCount();
  const current = Math.min(progress.currentLevel, total);

  return (
    <Screen back={false}>
      <ScrollView contentContainerStyle={styles.page}>
        <Hero />
        <Text style={styles.logo}>Lantern Logic</Text>
        <Text style={styles.tagline}>Light the dark, one lantern at a time.</Text>

        <View style={styles.actions}>
          <Button
            variant="primary"
            label={progress.currentLevel > 1 ? `Continue: Level ${current}` : 'Play'}
            detail={`${progress.currentLevel - 1} of ${total} solved`}
            onPress={() => router.push(`/play/${current}`)}
          />
          <Button
            label="Daily Lantern"
            detail={
              playedToday
                ? `Done today. Streak: ${progress.dailyStreak} day${progress.dailyStreak === 1 ? '' : 's'}`
                : progress.dailyStreak
                  ? `Keep your ${progress.dailyStreak}-day streak going`
                  : 'A new puzzle every day'
            }
            onPress={() => router.push('/daily')}
          />
          <View style={styles.row}>
            <Button flex label="Levels" onPress={() => router.push('/levels')} />
            <Button flex label="Night city" onPress={() => router.push('/city')} />
          </View>
          <Button label="Settings" onPress={() => router.push('/settings')} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingTop: 12, gap: 8, paddingBottom: 40 },
  logo: {
    color: colors.goldLight,
    fontSize: 42,
    fontWeight: '800',
    textAlign: 'center',
    textShadowColor: 'rgba(255,211,107,0.7)',
    textShadowRadius: 20,
  },
  tagline: { color: colors.muted, fontSize: 16, textAlign: 'center', marginBottom: 20 },
  actions: { gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
});
