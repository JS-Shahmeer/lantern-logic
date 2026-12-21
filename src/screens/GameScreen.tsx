/**
 * The game screen, shared by the level and Daily Lantern routes:
 * HUD, board, controls, the win card and the out-of-hearts card.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useGameFeedback } from '../feedback';
import { useGame } from '../state';
import { elapsedMs, formatTime, GameEvent, MAX_HEARTS } from '../state/game';
import { Board } from '../ui/board/Board';
import { Button } from '../ui/components/Button';
import { Screen } from '../ui/components/Screen';
import { GLOW_UP_MS } from '../ui/effects/GlowUp';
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

function Hearts({ n }: { n: number }) {
  const left = Math.max(0, n);
  return (
    <Text style={styles.hearts} accessibilityLabel={`${left} hearts left`}>
      {'♥'.repeat(left)}
      {'♡'.repeat(MAX_HEARTS - left)}
    </Text>
  );
}

interface Props {
  mode: 'levels' | 'daily';
  /** Level number for mode 'levels'. */
  levelNumber?: number;
}

export function GameScreen({ mode, levelNumber = 1 }: Props) {
  const { width } = useWindowDimensions();
  const px = Math.min(width - 32, 520);
  const game = useGame((s) => s.game);
  const progress = useGame((s) => s.progress);
  const settings = useGame((s) => s.settings);
  const a = useGame.getState();
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

  // Open the level this route is for (keeps an unfinished game when coming back to it).
  // Runs only when the route changes, never on store updates (a win must not reopen the level).
  useEffect(() => {
    const { openDaily, openLevel } = useGame.getState();
    if (mode === 'daily') openDaily();
    else openLevel(levelNumber);
  }, [mode, levelNumber]);

  useGameFeedback(game, settings);

  // Show the win card once the glow-up has played.
  const [showWin, setShowWin] = useState(false);
  useEffect(() => {
    setShowWin(false);
    if (game.status !== 'won') return;
    const id = setTimeout(() => setShowWin(true), settings.reduceEffects ? 300 : GLOW_UP_MS + 900);
    return () => clearTimeout(id);
  }, [game.status, game.level.id, settings.reduceEffects]);

  // Until the store has switched to this route's level, don't flash the previous board.
  const ready = mode === 'daily' ? game.mode === 'daily' : game.mode === 'levels' && game.levelNumber === levelNumber;

  const title = mode === 'daily' ? 'Daily Lantern' : `Level ${levelNumber}`;
  const time = formatTime(elapsedMs(game, Date.now()));
  const hints = game.hintsUsed ? ` with ${game.hintsUsed} hint${game.hintsUsed > 1 ? 's' : ''}` : '';
  const winText =
    mode === 'daily'
      ? `Lit in ${time}${hints}. Streak: ${progress.dailyStreak} day${progress.dailyStreak === 1 ? '' : 's'}.`
      : `Lit in ${time}${hints}. A new window glows in the night city.`;

  const goNext = () => {
    if (mode === 'daily') router.replace('/');
    else router.replace(`/play/${progress.currentLevel}`);
  };

  return (
    <Screen title={title} right={<Hearts n={game.hearts} />}>
      <ScrollView contentContainerStyle={styles.page} scrollEnabled={scrollEnabled}>
        <View style={styles.hud}>
          <Text style={styles.size}>
            {game.level.size}×{game.level.size} board
          </Text>
          <Timer />
        </View>

        <View style={{ width: px, height: px, alignSelf: 'center' }}>
          {ready && (
            <Board
              game={game}
              px={px}
              onTap={a.tap}
              onDragStart={a.beginDrag}
              onDragOver={a.dragOver}
              onTouchActive={(on) => setScrollEnabled(!on)}
              reduceEffects={settings.reduceEffects}
            />
          )}

          {showWin && (
            <View style={styles.veil}>
              <Text style={styles.veilTitle}>Board lit!</Text>
              <Text style={styles.veilText}>{winText}</Text>
              <Button variant="primary" label={mode === 'daily' ? 'Home' : 'Next level'} onPress={goNext} />
            </View>
          )}

          {game.status === 'out-of-hearts' && (
            <View style={styles.veil}>
              <Text style={styles.veilTitle}>Out of hearts</Text>
              <Text style={styles.veilText}>In the release build, a short rewarded ad refills your hearts.</Text>
              <View style={styles.row}>
                <Button variant="primary" label="Refill hearts" onPress={a.refillHearts} />
                <Button label="Restart" onPress={a.restart} />
              </View>
            </View>
          )}
        </View>

        <Text style={styles.message}>{messageFor(game.event)}</Text>

        <View style={styles.row}>
          <Button flex label="Undo" onPress={a.undo} />
          <Button flex label="Hint" onPress={a.hint} />
          <Button flex label="Restart" onPress={a.restart} />
        </View>

        <Pressable onPress={() => setShowHelp((v) => !v)} accessibilityRole="button" style={styles.helpToggle}>
          <Text style={styles.helpToggleText}>{showHelp ? 'Hide how to play' : 'How to play'}</Text>
        </Pressable>
        {showHelp && (
          <View style={styles.card}>
            <Text style={styles.rule}>• One lantern in every row, every column and every coloured garden.</Text>
            <Text style={styles.rule}>• Lanterns can't touch, not even diagonally.</Text>
            <Text style={styles.rule}>• Tap once for ×, twice for a lantern, three times to clear. Slide to mark many × at once.</Text>
            <Text style={styles.rule}>• Lit cells are ruled out. Play in the shadows: a lantern on a lit cell short-circuits and costs a heart.</Text>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 16, paddingBottom: 40, gap: 14 },
  hud: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  size: { color: colors.muted, fontSize: 15, fontWeight: '600' },
  timer: { color: colors.muted, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  hearts: { color: colors.red, fontSize: 20, letterSpacing: 3 },
  veil: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11,16,38,0.82)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  veilTitle: { color: colors.goldLight, fontSize: 34, fontWeight: '700', textShadowColor: colors.gold, textShadowRadius: 18 },
  veilText: { color: colors.muted, fontSize: 16, textAlign: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  message: { color: colors.muted, textAlign: 'center', minHeight: 22, fontWeight: '600' },
  helpToggle: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  helpToggleText: { color: colors.gold, fontSize: 15, fontWeight: '700' },
  card: { backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 16, padding: 16, gap: 4 },
  rule: { color: '#CFD4F5', fontSize: 15, lineHeight: 21 },
});
