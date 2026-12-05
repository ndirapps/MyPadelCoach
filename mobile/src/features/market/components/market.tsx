// Shared pieces of the marketplace screens.
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { C, R, Row, Small, Txt } from '@/ui/kit';
import type { Listing } from '@/features/market';
import { fill, useI18n } from '@/core/i18n';
import { mediaSource } from '@/core/services';

export const listingName = (l: Pick<Listing, 'brand' | 'model'>, untitled: string) => `${l.brand} ${l.model}`.trim() || untitled;
export const price = (n: number | null, none: string) => (n === null ? none : `₪${n.toLocaleString('en-US')}`);


export function StatusTag({ status }: { status: Listing['status'] }) {
  const { x } = useI18n();
  const m = x.market;
  const label = status === 'sold' ? m.sold : status === 'draft' ? m.draft : m.available;
  const bg = status === 'sold' ? C.dangerSoft : status === 'draft' ? C.warnSoft : C.accentSoft;
  const fg = status === 'sold' ? 'danger' : status === 'draft' ? 'warn' : 'accent';
  return <View style={{ backgroundColor: bg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }}><Txt size={12.5} weight="600" tone={fg}>{label}</Txt></View>;
}

export function ListingCard({ l, width, note }: { l: Listing; width: number; note?: string }) {
  const { x } = useI18n();
  const m = x.market;
  const name = listingName(l, m.untitled);
  const src = mediaSource(l.photos.front);
  const facts = [l.shape ? m.shapes[l.shape] : null, l.condition ? m.conditions[l.condition] : null].filter(Boolean).join(' · ');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${name}, ${price(l.priceIls, m.noPrice)}`} onPress={() => router.push(`/market/${l.id}`)}
      style={({ pressed }) => [{ width, backgroundColor: C.card, borderRadius: R, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }, pressed && { opacity: 0.8 }]}>
      <View style={{ width: '100%', aspectRatio: 1, backgroundColor: C.sunken, alignItems: 'center', justifyContent: 'center' }}>
        {src ? <Image source={src} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={150} /> : <Small>{m.noPhoto}</Small>}
        {l.status !== 'published' && <View style={{ position: 'absolute', top: 8, left: 8 }}><StatusTag status={l.status} /></View>}
      </View>
      <View style={{ padding: 10, gap: 2 }}>
        <Txt weight="700" numberOfLines={1}>{name}</Txt>
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt weight="700" num>{price(l.priceIls, m.noPrice)}</Txt>
        </Row>
        {!!facts && <Small numberOfLines={1}>{facts}</Small>}
        {!!note && <Small numberOfLines={1} tone="warn">{note}</Small>}
      </View>
    </Pressable>
  );
}

export function matchesText(l: Pick<Listing, 'matchesKind' | 'matchesN'>, m: ReturnType<typeof useI18n>['x']['market']): string {
  if (l.matchesKind === 'unknown') return m.matchesUnknown;
  if (l.matchesKind === 'approx' && l.matchesN !== null) return fill(m.matchesApprox, { n: l.matchesN });
  if (l.matchesKind === 'exact' && l.matchesN !== null) return l.matchesN === 1 ? m.matchesExact1 : fill(m.matchesExact, { n: l.matchesN });
  return m.notStated;
}
