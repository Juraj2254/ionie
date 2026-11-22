import { MOTION, color, font, spacing } from '@ionie/ui-tokens';
import { useEffect, useState } from 'react';
import { Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Button } from '@/components/Button';
import { EnergyScale } from '@/components/EnergyScale';
import { BeeMascot } from './BeeMascot';
import { SleepinessScale } from './SleepinessScale';

export interface QuickCheckInValues {
  cognitive: number;
  physical: number;
  kss?: number;
}

const DISMISS_DISTANCE_PX = 100;
const DISMISS_VELOCITY = 0.45;

/**
 * P2 Quick Check-in sheet (motion-and-interactions.md §1 Rule 5 & §3):
 * Draggable bottom sheet with top grabber (radius 38, continuous squircle),
 * explicit 44x44 Close button (WCAG 2.2 AA), and optimistic save.
 */
export function QuickCheckInSheet({
  visible,
  asksKss,
  initialValues,
  onClose,
  onSave,
}: {
  visible: boolean;
  asksKss: boolean;
  initialValues?: Partial<QuickCheckInValues> | null;
  onClose: () => void;
  onSave: (values: QuickCheckInValues) => void;
}) {
  const reduced = useReducedMotion();
  const [cognitive, setCognitive] = useState<number | null>(initialValues?.cognitive ?? null);
  const [physical, setPhysical] = useState<number | null>(initialValues?.physical ?? null);
  const [kss, setKss] = useState<number | null>(initialValues?.kss ?? null);
  const dragY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      dragY.set(0);
    }
  }, [dragY, visible]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_evt, gesture) => Math.abs(gesture.dy) > 4,
    onPanResponderMove: (_evt, gesture) => {
      // 1:1 downward, rubber-band 0.25x upward (motion-and-interactions.md §3).
      const next = gesture.dy >= 0 ? gesture.dy : gesture.dy * 0.25;
      dragY.set(next);
    },
    onPanResponderRelease: (_evt, gesture) => {
      if (gesture.dy > DISMISS_DISTANCE_PX || gesture.vy > DISMISS_VELOCITY) {
        if (reduced) {
          onClose();
          return;
        }
        const [x1, y1, x2, y2] = MOTION.EASE_DRAWER;
        dragY.set(
          withTiming(460, { duration: MOTION.TIMING_MICRO_MS, easing: Easing.bezier(x1, y1, x2, y2) }),
        );
        setTimeout(onClose, MOTION.TIMING_MICRO_MS);
      } else {
        dragY.set(reduced ? 0 : withSpring(0, MOTION.SPRING_SHEET));
      }
    },
    onPanResponderTerminate: () => {
      dragY.set(reduced ? 0 : withSpring(0, MOTION.SPRING_SHEET));
    },
  });

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.get() }],
  }));

  const canSave = cognitive !== null && physical !== null && (!asksKss || kss !== null);
  const beeEnergy = cognitive ?? physical ?? 5;

  const handleSave = () => {
    if (!canSave || cognitive === null || physical === null) return;
    onSave({
      cognitive,
      physical,
      ...(asksKss && kss !== null ? { kss } : {}),
    });
  };

  const sheetEntering = reduced
    ? FadeIn.duration(MOTION.TIMING_REDUCED_MS)
    : SlideInDown.springify()
        .damping(MOTION.SPRING_SHEET.damping)
        .stiffness(MOTION.SPRING_SHEET.stiffness)
        .mass(MOTION.SPRING_SHEET.mass);
  const sheetExiting = reduced
    ? FadeOut.duration(MOTION.TIMING_REDUCED_MS)
    : SlideOutDown.duration(MOTION.TIMING_MICRO_MS);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close quick check-in" onPress={onClose} style={styles.backdrop} />
        <Animated.View entering={sheetEntering} exiting={sheetExiting} style={[styles.sheet, sheetAnimatedStyle]}>
          <View {...panResponder.panHandlers} style={styles.dragHeader}>
            <View accessibilityElementsHidden style={styles.grabber} />
            <View style={styles.headerRow}>
              <View style={styles.headerTitleGroup}>
                <BeeMascot size={46} energyLevel={beeEnergy} />
                <Text accessibilityRole="header" style={styles.title}>Quick check-in</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close"
                onPress={onClose}
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>✕</Text>
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <EnergyScale label="Mental energy" value={cognitive} onChange={setCognitive} />
            <EnergyScale label="Physical energy" value={physical} onChange={setPhysical} />
            {asksKss ? <SleepinessScale value={kss} onChange={setKss} /> : null}
          </ScrollView>

          <View style={styles.footer}>
            <Button label="Save" accent="sodium" disabled={!canSave} onPress={handleSave} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(59, 40, 23, 0.36)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: color.cosmicLatte,
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    borderCurve: 'continuous',
    maxHeight: '88%',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  dragHeader: {
    paddingTop: 10,
    paddingHorizontal: spacing.screenX,
    paddingBottom: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: color.stardust,
    backgroundColor: color.white,
  },
  grabber: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.stardust,
    alignSelf: 'center',
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gap,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  title: {
    fontFamily: font.displayBold,
    fontSize: 22,
    lineHeight: 28,
    color: color.carbon,
  },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: color.cosmicLatte,
    borderWidth: 1.5,
    borderColor: color.stardust,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: font.textBold,
    fontSize: 18,
    color: color.carbon,
  },
  body: {
    padding: spacing.screenX,
    gap: 22,
  },
  footer: {
    borderTopWidth: 2,
    borderTopColor: color.stardust,
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.footerPadding,
    paddingBottom: spacing.footerPadding,
    backgroundColor: color.cosmicLatte,
  },
});
