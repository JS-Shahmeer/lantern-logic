import { useLocalSearchParams } from 'expo-router';
import { levelCount } from '../../data';
import { useGame } from '../../state';
import { GameScreen } from '../../screens/GameScreen';

export default function PlayLevel() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const current = useGame((s) => s.progress.currentLevel);
  const asked = Math.floor(Number(level));
  // Only solved levels and the current one can be played; anything else opens the current level.
  const n = Number.isFinite(asked) && asked >= 1 && asked <= Math.min(current, levelCount()) ? asked : Math.min(current, levelCount());
  return <GameScreen mode="levels" levelNumber={n} />;
}
