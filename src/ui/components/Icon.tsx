import { Image, ImageStyle, StyleProp } from 'react-native';
import { IconName, icons } from '../icons';

interface Props {
  name: IconName;
  size?: number;
  style?: StyleProp<ImageStyle>;
}

/** A glossy Fluent Emoji 3D icon. Decorative: screen readers skip it (labels live on the parent). */
export function Icon({ name, size = 28, style }: Props) {
  return <Image source={icons[name]} style={[{ width: size, height: size }, style]} resizeMode="contain" accessible={false} />;
}
