/** Settings: sound, haptics, reduce effects, and resetting progress. */
import Constants from 'expo-constants';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useGame } from '../state';
import { Settings } from '../state/settings';
import { Button } from '../ui/components/Button';
import { Screen } from '../ui/components/Screen';
import { colors } from '../ui/theme';

const ROWS: { key: keyof Settings; label: string; detail: string }[] = [
  { key: 'sound', label: 'Sound', detail: 'Chimes, fizzles and the glow-up' },
  { key: 'haptics', label: 'Haptics', detail: 'Vibration on taps, mistakes and wins' },
  { key: 'reduceEffects', label: 'Reduce effects', detail: 'No beam sweeps, shakes, ripples or fireflies' },
];

export default function SettingsScreen() {
  const settings = useGame((s) => s.settings);
  const { updateSettings, resetProgress } = useGame.getState();

  const confirmReset = () =>
    Alert.alert('Reset progress?', 'This clears every solved level, best time, daily streak and lit window. It cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: resetProgress },
    ]);

  return (
    <Screen title="Settings">
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.group}>
          {ROWS.map((r, k) => (
            <View key={r.key} style={[styles.row, k > 0 && styles.divider]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{r.label}</Text>
                <Text style={styles.detail}>{r.detail}</Text>
              </View>
              <Switch
                value={settings[r.key]}
                onValueChange={(v) => updateSettings({ [r.key]: v })}
                trackColor={{ true: colors.gold, false: '#2A3366' }}
                thumbColor={colors.ink}
                accessibilityLabel={r.label}
              />
            </View>
          ))}
        </View>
        <Button label="Reset progress" onPress={confirmReset} />
        <Text style={styles.version}>Version {Constants.expoConfig?.version ?? '1.0.0'}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 20, paddingBottom: 40 },
  group: { backgroundColor: colors.panel, borderRadius: 16, paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 68, gap: 12 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.12)' },
  label: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  detail: { color: colors.muted, fontSize: 13, marginTop: 2 },
  version: { color: '#5E679A', fontSize: 13, textAlign: 'center' },
});
