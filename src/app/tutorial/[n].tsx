import { useLocalSearchParams } from 'expo-router';
import { TutorialScreen } from '../../screens/TutorialScreen';

export default function Tutorial() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const number = Math.floor(Number(n));
  return <TutorialScreen number={Number.isFinite(number) && number >= 1 ? number : 1} />;
}
