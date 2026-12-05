// The VolleyAlley mark and wordmark. The mark is the exported emblem (brand/emblem.svg); the name is always set as
// text, in the two tones of brand/wordmark.svg: "Volley" in charcoal, "Alley" in the accent.
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { C, Txt } from './kit';
import { config } from '@/core/config';

export const Emblem = ({ size = 72 }: { size?: number }) => (
  <Image source={require('../../assets/emblem.png')} style={{ width: size, height: size }} contentFit="contain" accessibilityLabel={config.brand} />
);

/** The name as lettering. Always left-to-right, also inside a Hebrew screen. */
export const BrandName = ({ size = 22, center }: { size?: number; center?: boolean }) => (
  <Txt ltr size={size} weight="800" center={center} accessibilityLabel={config.brand} style={{ color: C.ink, letterSpacing: -0.02 * size }}>
    Volley<Text style={{ color: C.accent }}>Alley</Text>
  </Txt>
);

export const Wordmark = ({ size = 22 }: { size?: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
    <Emblem size={size * 1.5} />
    <BrandName size={size} />
  </View>
);
