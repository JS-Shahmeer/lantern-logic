/** Level select: glossy tiles. Solved levels shine gold with their best time, the current one pulses, future ones are locked. */
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { getLevel, levelCount } from '../data';
import { useGame } from '../state';
import { formatTime } from '../state/game';
import { Bouncy } from '../ui/components/Bouncy';
import { Floating } from '../ui/components/Floating';
import { Icon } from '../ui/components/Icon';
import { Screen } from '../ui/components/Screen';
import { buttonPalettes, colors, fonts } from '../ui/theme';

const COLUMNS = 5;
const GAP = 10;

function Tile({ n, size, state, best }: { n: number; size: number; state: 'solved' | 'current' | 'locked'; best?: number }) {
  const palette = state === 'solved' ? buttonPalettes.gold : state === 'current' ? buttonPalettes.pink : buttonPalettes.night;
  const body = (
    <View style={[styles.lip, { backgroundColor: palette[2], borderRadius: size * 0.28, paddingBottom: 4 }]}>
      <LinearGradient colors={[palette[0], palette[1]]} style={[styles.tile, { width: size, height: size - 4, borderRadius: size * 0.28 }]}>
        <View style={[styles.shine, { borderRadius: size * 0.2 }]} />
        {state === 'locked' ? (
          <Icon name="lock" size={size * 0.36} style={{ opacity: 0.7 }} />
        ) : (
          <>
            <Text style={[styles.num, { color: palette[3], fontSize: size * 0.34 }]}>{n}</Text>
            {best !== undefined && <Text style={[styles.best, { color: palette[3] }]}>{formatTime(best)}</Text>}
          </>
        )}
      </LinearGradient>
    </View>
  );
  if (state === 'locked') return <View accessibilityLabel={`Level ${n}, locked`}>{body}</View>;
  return (
    <Bouncy onPress={() => router.push(`/play/${n}`)} squash={0.1} pressedOffset={3} accessibilityLabel={`Level ${n}${state === 'solved' ? ', solved' : ', current'}`}>
      {state === 'current' ? (
        <Floating bob={3} sway={0} pulse={0.06} duration={900}>
          {body}
        </Floating>
      ) : (
        body
      )}
      {state === 'solved' && <Icon name="star" variant="badge" size={size * 0.32} style={styles.badge} />}
    </Bouncy>
  );
}

export default function Levels() {
  const { width } = useWindowDimensions();
  const progress = useGame((s) => s.progress);
  const total = levelCount();
  const tile = Math.floor((Math.min(width, 560) - 32 - GAP * (COLUMNS - 1)) / COLUMNS);
  const rowHeight = tile + GAP + 4;
  const rows = Math.ceil(total / COLUMNS);
  const currentRow = Math.floor((Math.min(progress.currentLevel, total) - 1) / COLUMNS);

  return (
    <Screen
      title="Levels"
      right={
        <View style={styles.count}>
          <Icon name="star" size={18} />
          <Text style={styles.countText}>
            {progress.currentLevel - 1}/{total}
          </Text>
        </View>
      }
    >
      <FlatList
        data={Array.from({ length: rows }, (_, r) => r)}
        keyExtractor={(r) => String(r)}
        contentContainerStyle={styles.list}
        initialScrollIndex={Math.max(0, currentRow - 2)}
        getItemLayout={(_, index) => ({ length: rowHeight, offset: rowHeight * index, index })}
        renderItem={({ item: r }) => (
          <View style={[styles.row, { height: rowHeight }]}>
            {Array.from({ length: COLUMNS }, (_, c) => {
              const n = r * COLUMNS + c + 1;
              if (n > total) return <View key={c} style={{ width: tile }} />;
              const state = n < progress.currentLevel ? 'solved' : n === progress.currentLevel ? 'current' : 'locked';
              const best = state === 'solved' ? progress.bestTimes[getLevel(n).id] : undefined;
              return <Tile key={c} n={n} size={tile} state={state} best={best} />;
            })}
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  countText: { color: colors.ink, fontSize: 15, fontFamily: fonts.bodyBold },
  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 40, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: GAP },
  lip: { shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 6, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  tile: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  shine: { position: 'absolute', top: 3, left: 6, right: 6, height: '40%', backgroundColor: 'rgba(255,255,255,0.3)' },
  num: { fontFamily: fonts.title, textShadowColor: 'rgba(0,0,0,0.2)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 0 },
  best: { fontFamily: fonts.bodyBold, fontSize: 10, marginTop: -2, opacity: 0.85 },
  badge: { position: 'absolute', top: -6, right: -6 },
});
