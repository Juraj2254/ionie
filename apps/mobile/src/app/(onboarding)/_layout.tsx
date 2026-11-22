import { MOTION, color } from '@ionie/ui-tokens';
import { Stack } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';

/**
 * Onboarding flow navigator (Lane A: A1–A6).
 * Respects Reduced Motion by switching step slides to a 140 ms fade.
 */
export default function OnboardingLayout() {
  const reduced = useReducedMotion();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: color.cosmicLatte },
        animation: reduced ? 'fade' : 'slide_from_right',
        animationDuration: reduced ? MOTION.TIMING_REDUCED_MS : MOTION.STEP_MS,
      }}
    />
  );
}
