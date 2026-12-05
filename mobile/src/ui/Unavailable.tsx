// Shown instead of a part of the app that is switched off (config.features), e.g. when an old link leads there.
import { View } from 'react-native';
import { router } from 'expo-router';
import { LOCAL } from '@/core/i18n/appStrings';
import { Btn, H1, Screen, Txt } from './kit';
import { useI18n } from '@/core/i18n';

export function Unavailable() {
  const { locale } = useI18n();
  const s = LOCAL[locale].unavailable;
  return (
    <Screen tabs scroll={false}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 }} testID="unavailable">
        <H1 center>{s.title}</H1>
        <Txt center tone="muted">{s.body}</Txt>
        <Btn kind="primary" label={s.back} onPress={() => router.replace('/feed')} />
      </View>
    </Screen>
  );
}
