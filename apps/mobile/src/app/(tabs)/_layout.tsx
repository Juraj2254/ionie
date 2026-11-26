import { color, font } from '@ionie/ui-tokens';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

function TodayIcon({ tint }: { tint: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 17a8 8 0 0 1 16 0"
        stroke={tint}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={17} r={2.5} fill={tint} />
      <Path d="M12 4v2.5M6.3 6.3l1.8 1.8M17.7 6.3l-1.8 1.8" stroke={tint} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ProfileIcon({ tint }: { tint: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3.5l6.5 3.75v7.5L12 18.5l-6.5-3.75v-7.5L12 3.5z"
        stroke={tint}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={11} r={2.4} fill={tint} />
    </Svg>
  );
}

/**
 * Floating iOS 26/27 Liquid-Glass-inspired capsule tab bar (motion-and-interactions.md §4).
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: color.xenon,
        tabBarInactiveTintColor: color.regolith,
        tabBarStyle: {
          position: 'absolute',
          left: 24,
          right: 24,
          bottom: 14,
          maxWidth: 340,
          alignSelf: 'center',
          height: 68,
          borderRadius: 34,
          borderCurve: 'continuous',
          backgroundColor: 'rgba(255, 253, 246, 0.94)',
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: 'rgba(240, 228, 200, 0.95)',
          paddingBottom: 8,
          paddingTop: 6,
          ...Platform.select({
            ios: {
              shadowColor: color.carbon,
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.12,
              shadowRadius: 24,
            },
            android: { elevation: 8 },
            default: {
              boxShadow: '0 10px 28px rgba(59, 40, 23, 0.12)',
              backdropFilter: 'blur(18px)',
            },
          }),
        },
        tabBarLabelStyle: {
          fontFamily: font.textBold,
          fontSize: 12,
          lineHeight: 16,
          letterSpacing: 0.1,
        },
      }}
    >
      <Tabs.Screen
        name="today"
        options={{
          title: 'Today',
          tabBarIcon: ({ color: tint }) => <TodayIcon tint={typeof tint === 'string' ? tint : color.regolith} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color: tint }) => <ProfileIcon tint={typeof tint === 'string' ? tint : color.regolith} />,
        }}
      />
    </Tabs>
  );
}
