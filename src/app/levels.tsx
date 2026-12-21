/** Level select: every level as a tile. Solved levels show their best time; future levels are locked. */
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { getLevel, levelCount } from '../data';
import { useGame } from '../state';
import { formatTime } from '../state/game';
import { Screen } from '../ui/components/Screen';
import { colors } from '../ui/theme';

const COLUMNS = 5;
const GAP = 10;

export default function Levels() {
  const { width } = useWindowDimensions();
  const progress = useGame((s) => s.progress);
  const total = levelCount();
  const tile = Math.floor((Math.min(width, 560) - 32 - GAP * (COLUMNS - 1)) / COLUMNS);
  const rowHeight = tile + GAP;
  const rows = Math.ceil(total / COLUMNS);
  const currentRow = Math.floor((Math.min(progress.currentLevel, total) - 1) / COLUMNS);

  return (
    <Screen title="Levels" right={<Text style={styles.count}>{progress.currentLevel - 1}/{total}</Text>}>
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
              const solved = n < progress.currentLevel;
              const current = n === progress.currentLevel;
              const locked = n > progress.currentLevel;
              const best = solved ? progress.bestTimes[getLevel(n).id] : undefined;
              return (
                <Pressable
                  key={c}
                  disabled={locked}
                  onPress={() => router.push(`/play/${n}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`Level ${n}${solved ? ', solved' : current ? ', current' : ', locked'}`}
                  style={({ pressed }) => [
                    styles.tile,
                    { width: tile, height: tile },
                    solved && styles.solved,
                    current && styles.current,
                    locked && styles.locked,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text style={[styles.num, current && styles.numCurrent, locked && styles.numLocked]}>{n}</Text>
                  {best !== undefined && <Text style={styles.best}>{formatTime(best)}</Text>}
                </Pressable>
              );
            })}
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { color: colors.muted, fontSize: 15, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 40, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: GAP },
  tile: { borderRadius: 12, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  solved: { backgroundColor: '#2A2A4A', borderWidth: 1, borderColor: 'rgba(255,211,107,0.45)' },
  current: { backgroundColor: colors.gold, shadowColor: colors.gold, shadowOpacity: 0.7, shadowRadius: 12, shadowOffset: { width: 0, height: 0 }, elevation: 6 },
  locked: { opacity: 0.4 },
  num: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  numCurrent: { color: '#2A1A00' },
  numLocked: { color: colors.muted },
  best: { color: colors.gold, fontSize: 11, marginTop: 2, fontVariant: ['tabular-nums'] },
});
