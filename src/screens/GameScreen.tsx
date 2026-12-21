/**
 * The game screen: HUD, board, controls and the win / out-of-hearts overlays.
 * Temporary home of the UI until module 9 moves screens into Expo Router (src/app).
 */
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { elapsedMs, formatTime, GameEvent, MAX_HEARTS } from '../state/game';
import { useGame } from '../state';
import { Board } from '../ui/board/Board';
import { GLOW_UP_MS } from '../ui/effects/GlowUp';
import { NightCity } from '../ui/components/NightCity';
import { colors } from '../ui/theme';

function messageFor(event: GameEvent): string {
  switch (event.type) {
    case 'short-circuit':
      return 'Short circuit! That cell is already lit.';
    case 'hint':
      return event.kind === 'remove' ? 'Hint: that lantern was in the wrong place.' : 'Hint: a lantern belongs here.';
    case 'refilled':
      return 'Hearts refilled.';
    default:
      return '';
  }
}

function Timer() {
  const game = useGame((s) => s.game);
  const [, setTick] = useState(0);
  useEffect(() => {
    if (game.status !== 'playing') return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [game.status, game.startedAt]);
  return <Text style={styles.timer}>{formatTime(elapsedMs(game, Date.now()))}</Text>;
}

function Button({ label, onPress, primary = false }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.button, primary && styles.primary, pressed && { opacity: 0.75 }]}
    >
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

export function GameScreen() {
  const { width } = useWindowDimensions();
  const px = Math.min(width - 32, 520);
  const game = useGame((s) => s.game);
  const progress = useGame((s) => s.progress);
  const a = useGame.getState();
  const [scrollEnabled, setScrollEnabled] = useState(true);

  // Show the win card once the glow-up has played.
  const [showWin, setShowWin] = useState(false);
  useEffect(() => {
    setShowWin(false);
    if (game.status !== 'won') return;
    const id = setTimeout(() => setShowWin(true), GLOW_UP_MS + 900);
    return () => clearTimeout(id);
  }, [game.status, game.level.id]);

  const title = game.mode === 'daily' ? 'Daily Lantern' : `Level ${game.levelNumber}`;
  const time = formatTime(elapsedMs(game, Date.now()));
  const hints = game.hintsUsed ? ` with ${game.hintsUsed} hint${game.hintsUsed > 1 ? 's' : ''}` : '';
  const winText =
    game.mode === 'daily'
      ? `Lit in ${time}${hints}. Streak: ${progress.dailyStreak} day${progress.dailyStreak === 1 ? '' : 's'}.`
      : `Lit in ${time}${hints}. A new window glows in the city.`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page} scrollEnabled={scrollEnabled}>
        <View style={styles.header}>
          <Text style={styles.logo}>Lantern Logic</Text>
          <View style={styles.tabs}>
            {(['levels', 'daily'] as const).map((m) => (
              <Pressable
                key={m}
                accessibilityRole="button"
                accessibilityState={{ selected: game.mode === m }}
                onPress={() => (m === 'daily' ? a.startDaily() : a.startLevel(progress.currentLevel))}
                style={[styles.tab, game.mode === m && styles.tabOn]}
              >
                <Text style={[styles.tabText, game.mode === m && styles.tabTextOn]}>{m === 'daily' ? 'Daily' : 'Levels'}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.hud}>
          <Text style={styles.level}>
            {title} <Text style={styles.size}>{game.level.size}×{game.level.size}</Text>
          </Text>
          <Timer />
          <Text style={styles.hearts} accessibilityLabel={`${game.hearts} hearts left`}>
            {'♥'.repeat(Math.max(0, game.hearts))}
            {'♡'.repeat(MAX_HEARTS - Math.max(0, game.hearts))}
          </Text>
        </View>

        <View style={{ width: px, height: px, alignSelf: 'center' }}>
          <Board game={game} px={px} onTap={a.tap} onDragStart={a.beginDrag} onDragOver={a.dragOver} onTouchActive={(on) => setScrollEnabled(!on)} />

          {showWin && (
            <View style={styles.veil}>
              <Text style={styles.veilTitle}>Board lit!</Text>
              <Text style={styles.veilText}>{winText}</Text>
              <Button primary label={game.mode === 'daily' ? 'Back to levels' : 'Next level'} onPress={a.nextLevel} />
            </View>
          )}

          {game.status === 'out-of-hearts' && (
            <View style={styles.veil}>
              <Text style={styles.veilTitle}>Out of hearts</Text>
              <Text style={styles.veilText}>In the release build, a short rewarded ad refills your hearts.</Text>
              <View style={styles.row}>
                <Button primary label="Refill hearts" onPress={a.refillHearts} />
                <Button label="Restart" onPress={a.restart} />
              </View>
            </View>
          )}
        </View>

        <Text style={styles.message}>{messageFor(game.event)}</Text>

        <View style={styles.controls}>
          <Button label="Undo" onPress={a.undo} />
          <Button label="Hint" onPress={a.hint} />
          <Button label="Restart" onPress={a.restart} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>How to play</Text>
          <Text style={styles.rule}>• One lantern in every row, every column and every coloured garden.</Text>
          <Text style={styles.rule}>• Lanterns can't touch, not even diagonally.</Text>
          <Text style={styles.rule}>• Tap once for ×, twice for a lantern, three times to clear. Slide to mark many × at once.</Text>
          <Text style={styles.rule}>• Lit cells are ruled out. Play in the shadows: a lantern on a lit cell short-circuits and costs a heart.</Text>
        </View>

        <NightCity solved={progress.solvedCount} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.night },
  page: { padding: 16, paddingBottom: 40, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 },
  logo: { color: colors.goldLight, fontSize: 30, fontWeight: '700', textShadowColor: 'rgba(255,211,107,0.6)', textShadowRadius: 14 },
  tabs: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 14, padding: 4, gap: 4 },
  tab: { minHeight: 40, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center' },
  tabOn: { backgroundColor: colors.panel },
  tabText: { color: colors.muted, fontWeight: '700', fontSize: 15 },
  tabTextOn: { color: colors.ink },
  hud: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  level: { color: colors.ink, fontSize: 20, fontWeight: '700' },
  size: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  timer: { color: colors.muted, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  hearts: { color: colors.red, fontSize: 20, letterSpacing: 3 },
  veil: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(11,16,38,0.82)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  veilTitle: { color: colors.goldLight, fontSize: 34, fontWeight: '700', textShadowColor: colors.gold, textShadowRadius: 18 },
  veilText: { color: colors.muted, fontSize: 16, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  message: { color: colors.muted, textAlign: 'center', minHeight: 22, fontWeight: '600' },
  controls: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, minHeight: 48, paddingHorizontal: 18, borderRadius: 12, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  primary: { backgroundColor: colors.gold, flex: 0 },
  primaryText: { color: '#2A1A00' },
  card: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 16, padding: 16, gap: 4 },
  cardTitle: { color: colors.goldLight, fontSize: 20, fontWeight: '700', marginBottom: 4 },
  rule: { color: '#CFD4F5', fontSize: 15, lineHeight: 21 },
});
