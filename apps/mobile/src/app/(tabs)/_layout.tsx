import { color, font } from '@ionie/ui-tokens';
import { Tabs } from 'expo-router';

/** Main app tab bar: Today (daily loop) and Profile (energy profile, weekly pattern, privacy). */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.xenon,
        tabBarInactiveTintColor: color.regolith,
        tabBarStyle: {
          backgroundColor: color.white,
          borderTopColor: color.stardust,
          borderTopWidth: 2,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: font.textBold,
          fontSize: 13,
        },
      }}
    >
      <Tabs.Screen name="today" options={{ title: 'Today' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
