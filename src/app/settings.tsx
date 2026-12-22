/** Settings: sound, haptics, reduce effects, reset progress, and credits for open-source art. */
import Constants from 'expo-constants';
import { Alert, Linking, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useGame } from '../state';
import { Settings } from '../state/settings';
import { Button } from '../ui/components/Button';
import { Card } from '../ui/components/Card';
import { Icon } from '../ui/components/Icon';
import { Screen } from '../ui/components/Screen';
import { IconName } from '../ui/icons';
import { colors, fonts } from '../ui/theme';

const ROWS: { key: keyof Settings; icon: IconName; label: string; detail: string }[] = [
  { key: 'sound', icon: 'sound', label: 'Sound', detail: 'Chimes, fizzles and the glow-up' },
  { key: 'haptics', icon: 'haptics', label: 'Haptics', detail: 'Vibration on taps, mistakes and wins' },
  { key: 'reduceEffects', icon: 'calm', label: 'Reduce effects', detail: 'Calmer: no sweeps, shakes, ripples or floating' },
];

const CREDITS = [
  { name: 'Ionicons', license: 'MIT licence', url: 'https://ionic.io/ionicons' },
  { name: 'Material Design Icons', license: 'Apache 2.0 licence', url: 'https://pictogrammers.com/library/mdi/' },
  { name: 'Fredoka font', license: 'SIL Open Font Licence', url: 'https://fonts.google.com/specimen/Fredoka' },
  { name: 'M PLUS Rounded 1c font', license: 'SIL Open Font Licence', url: 'https://fonts.google.com/specimen/M+PLUS+Rounded+1c' },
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
        <Card style={{ paddingVertical: 4 }}>
          {ROWS.map((r, k) => (
            <View key={r.key} style={[styles.row, k > 0 && styles.divider]}>
              <Icon name={r.icon} variant="badge" size={38} />
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>{r.label}</Text>
                <Text style={styles.detail}>{r.detail}</Text>
              </View>
              <Switch
                value={settings[r.key]}
                onValueChange={(v) => updateSettings({ [r.key]: v })}
                trackColor={{ true: colors.pink, false: '#2A3366' }}
                thumbColor="#FFFFFF"
                accessibilityLabel={r.label}
              />
            </View>
          ))}
        </Card>

        <Button size="small" color="pink" icon="restart" label="Reset progress" onPress={confirmReset} />

        <Card style={{ gap: 10 }}>
          <Text style={styles.label}>Credits</Text>
          {CREDITS.map((c) => (
            <Text key={c.name} style={styles.credit} onPress={() => Linking.openURL(c.url)} accessibilityRole="link">
              {c.name} <Text style={styles.license}>({c.license})</Text>
            </Text>
          ))}
          <Text style={styles.detail}>The lantern artwork and sound effects are original, made for this game.</Text>
        </Card>

        <Text style={styles.version}>Version {Constants.expoConfig?.version ?? '1.0.0'}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 16, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 72, gap: 12 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.16)' },
  label: { color: colors.ink, fontSize: 18, fontFamily: fonts.title },
  detail: { color: colors.muted, fontSize: 13, fontFamily: fonts.body, marginTop: 1 },
  credit: { color: colors.cyan, fontSize: 15, fontFamily: fonts.bodyBold },
  license: { color: colors.muted, fontFamily: fonts.body },
  version: { color: '#7A83BF', fontSize: 13, textAlign: 'center', fontFamily: fonts.body },
});
