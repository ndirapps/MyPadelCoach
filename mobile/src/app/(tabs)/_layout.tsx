// The signed-in app's tabs. The bar itself is shell/TabBar; which items it shows is shell/tabs.
import { Tabs } from 'expo-router';
import { config } from '@/core/config';
import { TabBar } from '@/shell/TabBar';
import { C } from '@/ui/kit';

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="feed" />
      <Tabs.Screen name="coach" options={config.features.coach ? undefined : { href: null }} />
      <Tabs.Screen name="market" />
      <Tabs.Screen name="chat" />
      <Tabs.Screen name="me" />
      <Tabs.Screen name="index" options={{ href: null }} />
    </Tabs>
  );
}
