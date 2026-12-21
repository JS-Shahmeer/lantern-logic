/** Page frame: night background, safe areas, and an optional header with a back button. */
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme';

interface Props {
  title?: string;
  /** Shown at the right of the header (e.g. hearts). */
  right?: ReactNode;
  back?: boolean;
  children: ReactNode;
}

export function Screen({ title, right, back = true, children }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {(title || back) && (
        <View style={styles.header}>
          {back ? (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              accessibilityRole="button"
              accessibilityLabel="Back"
              hitSlop={10}
              style={styles.back}
            >
              <Text style={styles.backText}>‹</Text>
            </Pressable>
          ) : (
            <View style={styles.back} />
          )}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <View style={styles.right}>{right}</View>
        </View>
      )}
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.night },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 52 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  backText: { color: colors.ink, fontSize: 34, lineHeight: 36, fontWeight: '400' },
  title: { flex: 1, color: colors.ink, fontSize: 20, fontWeight: '700' },
  right: { minWidth: 44, alignItems: 'flex-end', paddingRight: 4 },
});
