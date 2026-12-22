/**
 * Module 7: the game board.
 * Draws every layer with Skia and turns touches into taps and drags:
 *  - touch and release on one cell = tap (cycles cross / lantern / empty)
 *  - touch and slide across cells = drag (crosses every empty cell passed over, one undo step)
 */
import { Canvas, Group, RoundedRect } from '@shopify/react-native-skia';
import { useMemo, useRef } from 'react';
import { GestureResponderEvent, StyleSheet, View } from 'react-native';
import { computeLight } from '../../core/lighting';
import { GameState } from '../../state/game';
import { BeamSweep } from '../effects/BeamSweep';
import { GlowUp } from '../effects/GlowUp';
import { BlinkRing, Spotlight } from '../effects/Highlight';
import { ShortCircuit, useShake } from '../effects/ShortCircuit';
import { colors } from '../theme';
import { boardGeometry } from './geometry';
import { Gardens, LightLayer, Marks } from './layers';

interface Props {
  game: GameState;
  /** Board width and height in px. */
  px: number;
  onTap: (i: number) => void;
  onDragStart: (i: number) => void;
  onDragOver: (i: number) => void;
  /** Called with true while a finger is on the board, so a parent ScrollView can stop scrolling. */
  onTouchActive?: (active: boolean) => void;
  /** Player setting: skip sweeps, shakes, ripples and fireflies. */
  reduceEffects?: boolean;
  /** Tutorial: cells to spotlight with a blinking ring; every other cell is dimmed. */
  highlight?: number[];
}

export function Board({ game, px, onTap, onDragStart, onDragOver, onTouchActive, reduceEffects = false, highlight = [] }: Props) {
  const { level, board, event, eventId, status } = game;
  const g = useMemo(() => boardGeometry(level.size, px), [level.size, px]);
  const light = useMemo(() => computeLight(level, board), [level, board]);

  const placedIndex = event.type === 'placed' || (event.type === 'hint' && event.kind === 'place') ? event.index : -1;
  const shortIndex = event.type === 'short-circuit' ? event.index : -1;
  const transform = useShake(eventId, shortIndex >= 0, reduceEffects);

  // Touch handling: one cell touched and released is a tap; moving to another cell starts a drag.
  const touch = useRef<{ start: number; dragging: boolean; seen: Set<number> } | null>(null);
  const cellOf = (e: GestureResponderEvent) => g.cellAt(e.nativeEvent.locationX, e.nativeEvent.locationY);

  const onGrant = (e: GestureResponderEvent) => {
    const i = cellOf(e);
    touch.current = i >= 0 ? { start: i, dragging: false, seen: new Set([i]) } : null;
    onTouchActive?.(true);
  };
  const onMove = (e: GestureResponderEvent) => {
    const t = touch.current;
    if (!t) return;
    const i = cellOf(e);
    if (i < 0 || t.seen.has(i)) return;
    if (!t.dragging) {
      t.dragging = true;
      onDragStart(t.start);
    }
    t.seen.add(i);
    onDragOver(i);
  };
  const onRelease = () => {
    const t = touch.current;
    if (t && !t.dragging) onTap(t.start);
    touch.current = null;
    onTouchActive?.(false);
  };

  return (
    <View
      style={[styles.frame, { width: px, height: px }]}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={onGrant}
      onResponderMove={onMove}
      onResponderRelease={onRelease}
      onResponderTerminate={() => {
        touch.current = null;
        onTouchActive?.(false);
      }}
      accessibilityLabel={`Puzzle board, ${level.size} by ${level.size}`}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Canvas style={{ width: px, height: px }}>
          <Group transform={transform}>
            <RoundedRect x={0} y={0} width={px} height={px} r={22} color={colors.nightDeep} />
            <Group clip={{ rect: { x: 0, y: 0, width: px, height: px }, rx: 22, ry: 22 }}>
              <Gardens level={level} g={g} />
              {status !== 'won' && <LightLayer light={light} board={board} g={g} sweeping={placedIndex} />}
              {placedIndex >= 0 && status !== 'won' && <BeamSweep key={eventId} g={g} index={placedIndex} trigger={eventId} reduceEffects={reduceEffects} />}
              {status === 'won' && event.type === 'won' && <GlowUp level={level} g={g} from={event.index} reduceEffects={reduceEffects} />}
              {highlight.length > 0 && status !== 'won' && <Spotlight g={g} cells={highlight} />}
              <Marks board={board} g={g} popIndex={status === 'won' ? -1 : placedIndex} popTrigger={eventId} />
              {shortIndex >= 0 && <ShortCircuit key={eventId} g={g} index={shortIndex} trigger={eventId} />}
              {highlight.length > 0 && status !== 'won' && <BlinkRing key={highlight.join(',')} g={g} cells={highlight} />}
            </Group>
          </Group>
        </Canvas>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 22,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.16)',
    shadowColor: '#9B7BFF',
    shadowOpacity: 0.55,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
});
