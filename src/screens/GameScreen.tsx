/**
 * The game screen, shared by the level and Daily Lantern routes:
 * HUD, board, glossy controls, the bouncy win card and the out-of-hearts card.
 */
import { router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';
import { useGameFeedback } from '../feedback';
import { useGame } from '../state';
import { elapsedMs, formatTime, GameEvent, MAX_HEARTS } from '../state/game';
import { Board } from '../ui/board/Board';
import { Button } from '../ui/components/Button';
import { Card } from '../ui/components/Card';
import { Floating } from '../ui/components/Floating';
import { Icon } from '../ui/components/Icon';
import { LanternArt } from '../ui/components/LanternArt';
import { Screen } from '../ui/components/Screen';
import { GLOW_UP_MS } from '../ui/effects/GlowUp';
import { colors, fonts } from '../ui/theme';

function messageFor(event: GameEvent): string {
  switch (event.type) {
    case 'short-circuit':
      return 'Short circuit! That cell is already lit.';
    case 'hint':
      return event.kind === 'remove' ? 'That lantern was in the wrong place.' : 'A lantern belongs here!';
    case 'refilled':
      return 'Hearts refilled. You got this!';
    default:
      return '';
  }
}

function Pill({ children }: { children: ReactNode }) {
  return <View style={styles.pill}>{children}</View>;
}

function Timer() {
  const game = useGame((s) => s.game);
  const [, setTick] = useState(0);
  useEffect(() => {
    if (game.status !== 'playing') return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [game.status, game.startedAt]);
  return (
    <View style={styles.pillRow}>
      <Icon name="timer" size={15} color="#FFFFFF" />
      <Text style={styles.pillText}>{formatTime(elapsedMs(game, Date.now()))}</Text>
    </View>
  );
}

/** Heart icons; the last one lost pops and shrinks away. */
function Hearts({ n }: { n: number }) {
  const left = Math.max(0, n);
  const pop = useSharedValue(1);
  const [prev, setPrev] = useState(left);
  useEffect(() => {
    if (left < prev) pop.value = withSequence(withTiming(1.5, { duration: 120 }), withSpring(1, { damping: 6 }));
    setPrev(left);
  }, [left, prev, pop]);
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  return (
    <View style={styles.hearts} accessibilityLabel={`${left} hearts left`}>
      {Array.from({ length: MAX_HEARTS }, (_, k) => {
        const full = k < left;
        const justLost = k === left;
        const icon = <Icon name={full ? 'heart' : 'heartEmpty'} size={24} style={!full && { opacity: 0.45 }} />;
        return justLost ? (
          <Animated.View key={k} style={popStyle}>
            {icon}
          </Animated.View>
        ) : (
          <View key={k}>{icon}</View>
        );
      })}
    </View>
  );
}

interface Props {
  mode: 'levels' | 'daily';
  /** Level number for mode 'levels'. */
  levelNumber?: number;
}

export function GameScreen({ mode, levelNumber = 1 }: Props) {
  const { width } = useWindowDimensions();
  const px = Math.min(width - 28, 520);
  const game = useGame((s) => s.game);
  const progress = useGame((s) => s.progress);
  const settings = useGame((s) => s.settings);
  const a = useGame.getState();
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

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
  const hints = game.hintsUsed ? ` · ${game.hintsUsed} hint${game.hintsUsed > 1 ? 's' : ''}` : '';

  const goNext = () => {
    if (mode === 'daily') router.replace('/');
    else router.replace(`/play/${progress.currentLevel}`);
  };

  return (
    <Screen title={title} right={<Hearts n={game.hearts} />}>
      <ScrollView contentContainerStyle={styles.page} scrollEnabled={scrollEnabled}>
        <View style={styles.hud}>
          <Pill>
            <Text style={styles.pillText}>
              {game.level.size}×{game.level.size}
            </Text>
          </Pill>
          <Text style={styles.message} numberOfLines={1}>
            {messageFor(game.event)}
          </Text>
          <Pill>
            <Timer />
          </Pill>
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
              <Animated.View entering={settings.reduceEffects ? undefined : ZoomIn.springify().damping(12)} style={styles.popCard}>
                <View style={styles.trophyRow}>
                  <Floating bob={5} sway={14} duration={900}>
                    <Icon name="confetti" variant="badge" size={46} />
                  </Floating>
                  <Floating bob={10} sway={4} duration={1200}>
                    <Icon name="trophy" variant="badge" size={76} />
                  </Floating>
                  <Floating bob={5} sway={14} duration={1000} delay={200}>
                    <Icon name="sparkles" variant="badge" size={46} />
                  </Floating>
                </View>
                <Text style={styles.veilTitle}>Board lit!</Text>
                <Text style={styles.veilText}>
                  {time}
                  {hints}
                </Text>
                {mode === 'daily' ? (
                  <View style={styles.streak}>
                    <Icon name="fire" size={22} />
                    <Text style={styles.streakText}>
                      {progress.dailyStreak} day streak
                    </Text>
                  </View>
                ) : (
                  <View style={styles.streak}>
                    <Icon name="city" size={22} />
                    <Text style={styles.streakText}>A new window glows in the city</Text>
                  </View>
                )}
                <Button size="large" color="gold" icon={mode === 'daily' ? 'home' : 'play'} label={mode === 'daily' ? 'Home' : 'Next level'} onPress={goNext} />
              </Animated.View>
            </View>
          )}

          {game.status === 'out-of-hearts' && (
            <View style={styles.veil}>
              <Animated.View entering={settings.reduceEffects ? undefined : ZoomIn.springify().damping(12)} style={styles.popCard}>
                <Floating bob={6} sway={8} duration={1400}>
                  <Icon name="heartEmpty" variant="badge" size={70} />
                </Floating>
                <Text style={styles.veilTitle}>Out of hearts</Text>
                <Text style={styles.veilText}>In the release build, a short rewarded ad refills your hearts.</Text>
                <Button color="pink" icon="heart" label="Refill hearts" onPress={a.refillHearts} />
                <Button size="small" icon="restart" label="Restart level" onPress={a.restart} />
              </Animated.View>
            </View>
          )}
        </View>

        <View style={styles.row}>
          <Button flex size="small" color="cyan" icon="undo" label="Undo" onPress={a.undo} />
          <Button flex size="small" color="gold" icon="hint" label="Hint" onPress={a.hint} />
          <Button flex size="small" color="violet" icon="restart" label="Reset" onPress={a.restart} />
        </View>

        <Button size="small" label={showHelp ? 'Hide how to play' : 'How to play'} onPress={() => setShowHelp((v) => !v)} />
        {showHelp && (
          <Card style={{ gap: 8 }}>
            <View style={styles.ruleRow}>
              <LanternArt size={22} glow={false} style={{ marginHorizontal: 4 }} />
              <Text style={styles.rule}>One lantern in every row, every column and every coloured garden.</Text>
            </View>
            {(
              [
                ['sparkles', "Lanterns can't touch, not even diagonally."],
                ['touch', 'Tap once for ×, twice for a lantern, three times to clear. Slide to mark lots of × at once.'],
                ['heart', 'Lit cells are ruled out. Play in the shadows: a lantern on a lit cell short-circuits and costs a heart.'],
              ] as const
            ).map(([icon, text]) => (
              <View key={icon} style={styles.ruleRow}>
                <Icon name={icon} variant="badge" size={30} />
                <Text style={styles.rule}>{text}</Text>
              </View>
            ))}
            <Button size="small" color="cyan" icon="school" label="Replay the tutorial" onPress={() => router.push('/tutorial/1')} />
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 14, paddingBottom: 40, gap: 14 },
  hud: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  pillRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pillText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 14, fontVariant: ['tabular-nums'] },
  hearts: { flexDirection: 'row', gap: 2 },
  message: { flex: 1, color: colors.goldLight, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 13 },
  veil: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11,16,38,0.55)',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  popCard: {
    width: '92%',
    alignItems: 'stretch',
    gap: 12,
    padding: 20,
    borderRadius: 28,
    backgroundColor: 'rgba(36,30,110,0.96)',
    borderWidth: 2,
    borderColor: 'rgba(255,211,107,0.6)',
    shadowColor: colors.gold,
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 10,
  },
  trophyRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8 },
  veilTitle: {
    color: colors.goldLight,
    fontSize: 38,
    fontFamily: fonts.title,
    textAlign: 'center',
    textShadowColor: colors.orange,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 1,
  },
  veilText: { color: colors.muted, fontSize: 16, fontFamily: fonts.body, textAlign: 'center' },
  streak: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  streakText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 15 },
  row: { flexDirection: 'row', gap: 8 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rule: { flex: 1, color: '#E3E6FF', fontSize: 15, lineHeight: 21, fontFamily: fonts.body },
});
