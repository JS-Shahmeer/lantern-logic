/** The night-city skyline: one window lights up for every puzzle solved. */
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const BUILDINGS = [70, 110, 90, 130, 80, 120, 95];
const WINDOWS_PER_ROW = 3;
const ROWS = 3;
export const CITY_WINDOWS = BUILDINGS.length * WINDOWS_PER_ROW * ROWS;

export function NightCity({ solved }: { solved: number }) {
  let n = 0;
  return (
    <View>
      <Text style={styles.title}>Night city</Text>
      <Text style={styles.sub}>
        {solved} window{solved === 1 ? '' : 's'} lit. Every solved puzzle lights one more.
      </Text>
      <View style={styles.city}>
        {BUILDINGS.map((h, b) => (
          <View key={b} style={[styles.building, { height: h }]}>
            {Array.from({ length: WINDOWS_PER_ROW * ROWS }, (_, w) => {
              const on = n++ < solved;
              return <View key={w} style={[styles.window, on && styles.on]} />;
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.goldLight, fontSize: 20, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 14, marginTop: 2, marginBottom: 10 },
  city: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 140, borderBottomWidth: 3, borderBottomColor: '#1C2554' },
  building: { flex: 1, backgroundColor: '#141C44', borderTopLeftRadius: 4, borderTopRightRadius: 4, padding: 7, flexDirection: 'row', flexWrap: 'wrap', gap: 5, alignContent: 'flex-start' },
  window: { width: '24%', height: 9, borderRadius: 2, backgroundColor: '#1F2A5C' },
  on: { backgroundColor: colors.gold, shadowColor: colors.gold, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } },
});
