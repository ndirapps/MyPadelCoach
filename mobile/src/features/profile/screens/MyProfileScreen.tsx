// My profile: who I am to other members, what they can and cannot see, and the way into editing and settings.
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Btn, IconBtn, Notice, Row, Screen, Small } from '@/ui/kit';
import { Counts, Details, ProfileHead, Tag } from '@/features/profile/components/profileParts';
import { UserPosts } from '@/features/feed/components/profilePosts';
import { MyReelSection } from '@/features/reels/components/reel';
import { config } from '@/core/config';
import { fill, useI18n } from '@/core/i18n';
import { useSession } from '@/features/auth/session';

export default function MyProfile() {
  const { x } = useI18n(); const { who, refresh } = useSession();
  const s = x.social;
  const [busy, setBusy] = useState(false);
  const reload = useCallback(async () => { setBusy(true); try { await refresh(); } finally { setBusy(false); } }, [refresh]);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  if (who.state !== 'verified') return null;
  const me = who;
  const requests = me.social.requests;
  return (
    <Screen tabs title={x.shell.myProfile} refreshing={busy} onRefresh={() => void reload()}
      right={<IconBtn name="settings-outline" label={s.settings} onPress={() => router.push('/me/settings')} />}>
      <ProfileHead name={me.displayName} username={me.username} avatarUrl={me.avatarUrl} tags={me.isPrivate ? <Tag icon="lock-closed">{s.privateBadge}</Tag> : undefined} />
      {!!me.username && <Counts username={me.username} counts={me.social} links />}
      {requests > 0 && (
        <Notice>
          {requests === 1 ? s.requestsNotice1 : fill(s.requestsNotice, { n: requests })}
        </Notice>
      )}
      {requests > 0 && <Btn small label={s.requestsOpen} onPress={() => router.push('/me/requests')} />}
      <Row>
        <Btn kind="primary" icon="create-outline" label={x.profile.edit} style={{ flex: 1 }} testID="edit-profile" onPress={() => router.push('/me/edit')} />
        <Btn icon="settings-outline" label={s.settings} testID="open-settings" onPress={() => router.push('/me/settings')} />
      </Row>
      {config.features.reels && <MyReelSection />}
      <Details p={me} vis={me.visibility} />
      <Small>{x.profile.publicNote}</Small>
      <Btn icon="pricetag-outline" label={x.market.mine} onPress={() => router.push('/market/mine')} />
      {!!me.username && <UserPosts username={me.username} />}
    </Screen>
  );
}
