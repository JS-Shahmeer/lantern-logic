/** Home: floating lanterns, the title, and big glossy buttons for every part of the game. */
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { dayNumber, levelCount } from '../data';
import { useGame } from '../state';
import { Button } from '../ui/components/Button';
import { Floating } from '../ui/components/Floating';
import { Icon } from '../ui/components/Icon';
import { LanternArt } from '../ui/components/LanternArt';
import { Screen } from '../ui/components/Screen';
import { colors, fonts } from '../ui/theme';

function Hero() {
  return (
    <View style={styles.hero} accessibilityLabel="Three glowing paper lanterns">
      <View style={styles.glow} />
      <Floating bob={10} sway={5} duration={2800} style={[styles.lamp, { left: '4%', top: 22 }]}>
        <LanternArt size={56} />
      </Floating>
      <Floating bob={14} sway={4} duration={3200} delay={300} style={[styles.lamp, { left: '50%', marginLeft: -66, top: -26 }]}>
        <LanternArt size={82} />
      </Floating>
      <Floating bob={9} sway={6} duration={2500} delay={700} style={[styles.lamp, { right: '4%', top: 34 }]}>
        <LanternArt size={50} />
      </Floating>
      <Floating bob={6} sway={12} pulse={0.15} duration={1800} delay={200} style={[styles.lamp, { left: '30%', top: 128 }]}>
        <Icon name="sparkles" size={28} />
      </Floating>
      <Floating bob={6} sway={12} pulse={0.15} duration={2100} delay={900} style={[styles.lamp, { right: '27%', top: 14 }]}>
        <Icon name="sparkles" size={22} />
      </Floating>
    </View>
  );
}

function Chip({ icon, text }: { icon: 'fire' | 'star'; text: string }) {
  return (
    <View style={styles.chip}>
      <Icon name={icon} size={18} />
      <Text style={styles.chipText}>{text}</Text>
    </View>
  );
}

export default function Home() {
  const progress = useGame((s) => s.progress);
  const playedToday = progress.lastDailyDay === dayNumber(new Date());
  const total = levelCount();
  const current = Math.min(progress.currentLevel, total);
  // New players start with the guided tutorial; anyone who has already solved a level skips it.
  const needsTutorial = progress.tutorialsDone < 2 && progress.currentLevel === 1;
  const play = () => router.push(needsTutorial ? `/tutorial/${progress.tutorialsDone + 1}` : `/play/${current}`);

  return (
    <Screen back={false} moon>
      <ScrollView contentContainerStyle={styles.page}>
        <Hero />
        <Text style={styles.logo}>Lantern Logic</Text>
        <Text style={styles.tagline}>Light the dark, one lantern at a time</Text>

        <View style={styles.chips}>
          <Chip icon="star" text={`${progress.currentLevel - 1} solved`} />
          <Chip icon="fire" text={`${progress.dailyStreak} day streak`} />
        </View>

        <View style={styles.actions}>
          <Button
            size="large"
            color="gold"
            icon="play"
            label={progress.currentLevel > 1 ? `Level ${current}` : 'Play'}
            detail={progress.currentLevel > 1 ? 'Continue' : needsTutorial ? 'Learn in 2 quick steps' : 'Start your first puzzle'}
            onPress={play}
          />
          <Button
            color="pink"
            icon="daily"
            label="Daily Lantern"
            detail={playedToday ? 'Done today. Come back tomorrow!' : 'A new puzzle every day'}
            onPress={() => router.push('/daily')}
          />
          <View style={styles.row}>
            <Button flex color="cyan" icon="star" label="Levels" onPress={() => router.push('/levels')} />
            <Button flex color="violet" icon="city" label="City" onPress={() => router.push('/city')} />
          </View>
          <View style={styles.row}>
            <Button flex size="small" icon="school" label="How to play" onPress={() => router.push('/tutorial/1')} />
            <Button flex size="small" icon="settings" label="Settings" onPress={() => router.push('/settings')} />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingTop: 0, gap: 6, paddingBottom: 40 },
  hero: { height: 180, marginTop: 6 },
  glow: {
    position: 'absolute',
    left: '50%',
    top: 40,
    width: 220,
    height: 120,
    marginLeft: -110,
    borderRadius: 110,
    backgroundColor: colors.orange,
    opacity: 0.18,
    shadowColor: colors.orange,
    shadowOpacity: 1,
    shadowRadius: 50,
  },
  lamp: { position: 'absolute' },
  logo: {
    color: colors.goldLight,
    fontSize: 48,
    fontFamily: fonts.title,
    textAlign: 'center',
    textShadowColor: colors.orange,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 1,
  },
  tagline: { color: colors.muted, fontSize: 15, fontFamily: fonts.body, textAlign: 'center' },
  chips: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginVertical: 16 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  chipText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 14 },
  actions: { gap: 14 },
  row: { flexDirection: 'row', gap: 12 },
});
