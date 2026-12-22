/** Page frame: animated night sky, safe areas, and an optional header with a round back button. */
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts } from '../theme';
import { Bouncy } from './Bouncy';
import { Sky } from './Sky';

interface Props {
  title?: string;
  /** Shown at the right of the header (e.g. hearts). */
  right?: ReactNode;
  back?: boolean;
  /** Show the floating moon in the sky. */
  moon?: boolean;
  children: ReactNode;
}

export function Screen({ title, right, back = true, moon = false, children }: Props) {
  return (
    <View style={styles.root}>
      <Sky moon={moon} />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        {(title || back) && (
          <View style={styles.header}>
            {back ? (
              <Bouncy
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                accessibilityLabel="Back"
                squash={0.12}
                style={styles.back}
              >
                <Text style={styles.backText}>‹</Text>
              </Bouncy>
            ) : (
              <View style={styles.spacer} />
            )}
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            <View style={styles.right}>{right}</View>
          </View>
        )}
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, minHeight: 60, gap: 10 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: colors.ink, fontSize: 32, lineHeight: 36, marginTop: -3, fontFamily: fonts.title },
  spacer: { width: 44 },
  title: {
    flex: 1,
    color: colors.ink,
    fontSize: 24,
    fontFamily: fonts.title,
    textShadowColor: 'rgba(155,123,255,0.8)',
    textShadowRadius: 12,
  },
  right: { minWidth: 44, alignItems: 'flex-end' },
});
