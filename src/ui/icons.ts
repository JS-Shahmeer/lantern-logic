/**
 * App icons: Fluent Emoji 3D by Microsoft, MIT licensed
 * (https://github.com/microsoft/fluentui-emoji, licence in assets/icons/LICENSE-fluent-emoji.txt).
 * Resized to 192 px.
 */
export const icons = {
  lantern: require('../../assets/icons/lantern.png'),
  heart: require('../../assets/icons/heart.png'),
  heartEmpty: require('../../assets/icons/heart-empty.png'),
  hint: require('../../assets/icons/hint.png'),
  undo: require('../../assets/icons/undo.png'),
  home: require('../../assets/icons/home.png'),
  settings: require('../../assets/icons/settings.png'),
  daily: require('../../assets/icons/daily.png'),
  fire: require('../../assets/icons/fire.png'),
  sparkles: require('../../assets/icons/sparkles.png'),
  trophy: require('../../assets/icons/trophy.png'),
  moon: require('../../assets/icons/moon.png'),
  star: require('../../assets/icons/star.png'),
  lock: require('../../assets/icons/lock.png'),
  night: require('../../assets/icons/night.png'),
  city: require('../../assets/icons/city.png'),
  play: require('../../assets/icons/play.png'),
  check: require('../../assets/icons/check.png'),
  confetti: require('../../assets/icons/confetti.png'),
  shootingStar: require('../../assets/icons/shooting-star.png'),
} as const;

export type IconName = keyof typeof icons;
