/**
 * Guided tutorial: a coach bubble explains one thing at a time, the right square blinks,
 * a hand points at it, and every other square is locked until the step is done.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { useGameFeedback } from '../feedback';
import { useGame } from '../state';
import { CROSS } from '../core/types';
import { getTutorial, stepAllows, stepDone, TUTORIAL_COUNT, TutorialStep } from '../tutorial';
import { boardGeometry } from '../ui/board/geometry';
import { Board } from '../ui/board/Board';
import { Bouncy } from '../ui/components/Bouncy';
import { Button } from '../ui/components/Button';
import { Floating } from '../ui/components/Floating';
import { Icon } from '../ui/components/Icon';
import { LanternArt } from '../ui/components/LanternArt';
import { Screen } from '../ui/components/Screen';
import { GLOW_UP_MS } from '../ui/effects/GlowUp';
import { colors, fonts } from '../ui/theme';

/** The cell the hand should point at for this step. */
function pointerCell(step: TutorialStep, board: number[]): number | null {
  if (step.kind === 'cross') return step.cells.find((i) => board[i] !== CROSS) ?? null;
  if (step.kind === 'info' || step.kind === 'free') return null;
  return step.cells[0] ?? null;
}

export function TutorialScreen({ number }: { number: number }) {
  const tutorial = getTutorial(number);
  const { width } = useWindowDimensions();
  const px = Math.min(width - 28, 440);
  const g = boardGeometry(tutorial.level.size, px);
  const game = useGame((s) => s.game);
  const settings = useGame((s) => s.settings);
  const a = useGame.getState();
  const [stepIndex, setStepIndex] = useState(0);
  const [nudge, setNudge] = useState('');
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [showDone, setShowDone] = useState(false);

  // Start this tutorial fresh whenever the route opens.
  useEffect(() => {
    useGame.getState().openTutorial(tutorial.number);
    setStepIndex(0);
    setShowDone(false);
  }, [tutorial.number]);

  useGameFeedback(game, settings);

  const ready = game.mode === 'tutorial' && game.levelNumber === tutorial.number;
  const step = tutorial.steps[Math.min(stepIndex, tutorial.steps.length - 1)];

  // Advance automatically once the player has done what the step asked.
  const lastEvent = useRef(game.eventId);
  useEffect(() => {
    if (!ready || game.eventId === lastEvent.current) return;
    lastEvent.current = game.eventId;
    if (stepDone(step, game)) {
      setNudge('');
      const id = setTimeout(() => setStepIndex((k) => Math.min(k + 1, tutorial.steps.length - 1)), step.kind === 'short' ? 700 : 350);
      return () => clearTimeout(id);
    }
  }, [game, ready, step, tutorial.steps.length]);

  // Finished: show the done card after the glow-up.
  useEffect(() => {
    if (!ready || game.status !== 'won') return;
    const id = setTimeout(() => setShowDone(true), settings.reduceEffects ? 300 : GLOW_UP_MS + 700);
    return () => clearTimeout(id);
  }, [ready, game.status, settings.reduceEffects]);

  // Coach bubble wiggles when the player taps a locked square.
  const wiggle = useSharedValue(0);
  const wiggleStyle = useAnimatedStyle(() => ({ transform: [{ translateX: wiggle.value }] }));
  const blocked = () => {
    const t = { duration: 50 };
    wiggle.value = withSequence(withTiming(-8, t), withTiming(8, t), withTiming(-5, t), withTiming(0, t));
    setNudge(step.kind === 'info' ? 'Read the tip, then press Next.' : 'Tap the glowing square!');
  };
  const guard = (fn: (i: number) => void) => (i: number) => (stepAllows(step, i) ? fn(i) : blocked());

  const next = () => setStepIndex((k) => Math.min(k + 1, tutorial.steps.length - 1));
  const finish = () => {
    if (tutorial.number < TUTORIAL_COUNT) router.replace(`/tutorial/${tutorial.number + 1}`);
    else router.replace(`/play/${Math.max(1, useGame.getState().progress.currentLevel)}`);
  };
  const skip = () => {
    a.skipTutorials();
    router.replace(`/play/${Math.max(1, useGame.getState().progress.currentLevel)}`);
  };

  const highlight = ready && game.status !== 'won' && step.kind !== 'info' && step.kind !== 'free' ? step.cells : [];
  const pointAt = ready && game.status !== 'won' ? pointerCell(step, game.board) : null;
  const point = pointAt !== null ? g.center(pointAt) : null;

  return (
    <Screen title={tutorial.title} right={<Bouncy onPress={skip} accessibilityLabel="Skip tutorial" squash={0.1}><Text style={styles.skip}>Skip</Text></Bouncy>}>
      <ScrollView contentContainerStyle={styles.page} scrollEnabled={scrollEnabled}>
        {/* Coach bubble */}
        <Animated.View style={[styles.coachRow, wiggleStyle]}>
          <Floating bob={5} sway={5} duration={1600}>
            <LanternArt size={40} />
          </Floating>
          <Animated.View key={`${tutorial.number}-${stepIndex}`} entering={settings.reduceEffects ? undefined : FadeInDown.springify().damping(14)} style={styles.bubble}>
            <Text style={styles.bubbleText}>{showDone ? tutorial.doneText : step.text}</Text>
            {!!nudge && !showDone && <Text style={styles.nudge}>{nudge}</Text>}
            <View style={styles.bubbleFooter}>
              <View style={styles.dots}>
                {tutorial.steps.map((_, k) => (
                  <View key={k} style={[styles.dot, k < stepIndex && styles.dotDone, k === stepIndex && styles.dotNow]} />
                ))}
              </View>
              {step.kind === 'info' && !showDone && <Button size="small" color="gold" icon="next" label="Next" onPress={next} />}
            </View>
          </Animated.View>
        </Animated.View>

        <View style={{ width: px, height: px, alignSelf: 'center' }}>
          {ready && (
            <Board
              game={game}
              px={px}
              onTap={guard(a.tap)}
              onDragStart={guard(a.beginDrag)}
              onDragOver={(i) => stepAllows(step, i) && a.dragOver(i)}
              onTouchActive={(on) => setScrollEnabled(!on)}
              reduceEffects={settings.reduceEffects}
              highlight={highlight}
            />
          )}
          {point && (
            <View pointerEvents="none" style={[styles.hand, { left: point.x - 6, top: point.y + g.cell * 0.12 }]}>
              <Floating bob={10} sway={0} duration={600}>
                <Icon name="tap" size={Math.max(38, g.cell * 0.55)} color="#FFFFFF" />
              </Floating>
            </View>
          )}
          {showDone && (
            <View style={styles.veil}>
              <Animated.View entering={settings.reduceEffects ? undefined : ZoomIn.springify().damping(12)} style={styles.doneCard}>
                <Floating bob={8} sway={4} duration={1200}>
                  <Icon name="trophy" variant="badge" size={70} />
                </Floating>
                <Text style={styles.doneTitle}>{tutorial.number < TUTORIAL_COUNT ? 'Nice!' : 'You\'re ready!'}</Text>
                <Button
                  size="large"
                  color="gold"
                  icon={tutorial.number < TUTORIAL_COUNT ? 'next' : 'play'}
                  label={tutorial.number < TUTORIAL_COUNT ? 'Next tutorial' : 'Start Level 1'}
                  onPress={finish}
                />
              </Animated.View>
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 14, paddingBottom: 40, gap: 16 },
  skip: { color: colors.muted, fontFamily: fonts.bodyBold, fontSize: 15, paddingHorizontal: 8, paddingVertical: 10 },
  coachRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  bubble: {
    flex: 1,
    minHeight: 120,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderTopLeftRadius: 6,
    padding: 14,
    gap: 8,
    shadowColor: colors.violet,
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
  bubbleText: { color: '#1C1A4A', fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 24 },
  nudge: { color: '#E0245E', fontFamily: fonts.bodyBold, fontSize: 14 },
  bubbleFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', gap: 8 },
  dots: { flexDirection: 'row', gap: 5, flexShrink: 1, flexWrap: 'wrap' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D9DBF2' },
  dotDone: { backgroundColor: colors.violet },
  dotNow: { backgroundColor: colors.orange, width: 18 },
  hand: { position: 'absolute', shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
  veil: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11,16,38,0.5)',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneCard: {
    width: '88%',
    alignItems: 'stretch',
    gap: 12,
    padding: 20,
    borderRadius: 28,
    backgroundColor: 'rgba(36,30,110,0.96)',
    borderWidth: 2,
    borderColor: 'rgba(255,211,107,0.6)',
  },
  doneTitle: {
    color: colors.goldLight,
    fontSize: 36,
    fontFamily: fonts.title,
    textAlign: 'center',
    textShadowColor: colors.orange,
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 1,
  },
});
