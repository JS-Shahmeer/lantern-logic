/** The night-city skyline: one window lights up (and glows) for every puzzle solved. */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

const BUILDINGS = [90, 140, 115, 170, 100, 155, 120];
const WINDOWS_PER_ROW = 3;
const ROWS = 3;
export const CITY_WINDOWS = BUILDINGS.length * WINDOWS_PER_ROW * ROWS;

export function NightCity({ solved }: { solved: number }) {
  let n = 0;
  return (
    <View>
      <Text style={styles.sub}>
        {Math.min(solved, CITY_WINDOWS)} of {CITY_WINDOWS} windows lit. Every solved puzzle lights one more.
      </Text>
      <View style={styles.city}>
        {BUILDINGS.map((h, b) => (
          <LinearGradient key={b} colors={['#3B3F9E', '#1A1F5C']} style={[styles.building, { height: h }]}>
            {Array.from({ length: WINDOWS_PER_ROW * ROWS }, (_, w) => {
              const on = n++ < solved;
              return <View key={w} style={[styles.window, on && styles.on]} />;
            })}
          </LinearGradient>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sub: { color: colors.muted, fontSize: 14, fontFamily: fonts.body, marginBottom: 12, textAlign: 'center' },
  city: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 180, borderBottomWidth: 4, borderBottomColor: '#2A2F7A' },
  building: {
    flex: 1,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    padding: 7,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    alignContent: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  window: { width: '24%', height: 10, borderRadius: 3, backgroundColor: '#14184A' },
  on: { backgroundColor: colors.gold, shadowColor: colors.orange, shadowOpacity: 1, shadowRadius: 8, shadowOffset: { width: 0, height: 0 }, elevation: 4 },
});
