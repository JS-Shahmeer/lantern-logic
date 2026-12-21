import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { getDailyLevel, getLevel, levelCount } from './src/data';

// Temporary screen: proves the core modules and level packs load on a device.
// It is replaced by the real board (modules 7-9).
export default function App() {
  const first = getLevel(1);
  const daily = getDailyLevel();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lantern Logic</Text>
      <Text style={styles.line}>{levelCount()} levels loaded</Text>
      <Text style={styles.line}>Level 1 is {first.size}×{first.size}</Text>
      <Text style={styles.line}>Today's Daily Lantern: {daily.id}</Text>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B1026', alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { color: '#FFF3C4', fontSize: 34, fontWeight: '700', marginBottom: 12 },
  line: { color: '#C9CFF2', fontSize: 16 },
});
