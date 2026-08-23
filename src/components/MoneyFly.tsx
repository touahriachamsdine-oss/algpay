import React, { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { COLORS } from '../theme';

interface MoneyFlyProps {
  visible: boolean;
  /** Screen-relative start (sender) and end (recipient) positions */
  from: { x: number; y: number };
  to: { x: number; y: number };
  amount: number;
  onComplete?: () => void;
}

/**
 * "Money flies toward the recipient" success animation.
 * Amount chip arcs from the source point to the recipient avatar,
 * which then springs on arrival.
 */
export const MoneyFly: React.FC<MoneyFlyProps> = ({
  visible,
  from,
  to,
  amount,
  onComplete,
}) => {
  const progress = useSharedValue(0);
  const scale = useSharedValue(0.6);

  useEffect(() => {
    if (!visible) return;

    progress.value = 0;
    scale.value = withSpring(1, { damping: 12 });

    progress.value = withDelay(
      120,
      withTiming(
        1,
        { duration: 900, easing: Easing.in(Easing.cubic) },
        finished => {
          if (finished && onComplete) {
            runOnJS(onComplete)();
          }
        }
      )
    );
  }, [visible]);

  if (!visible) return null;

  const animatedStyle = useAnimatedStyle(() => {
    // Arc: interpolate x linearly, y with a parabolic bump
    const t = progress.value;
    const x = from.x + (to.x - from.x) * t;
    const arcLift = Math.sin(t * Math.PI) * -80; // rises then falls
    const y = from.y + (to.y - from.y) * t + arcLift;
    const opacity = t < 0.9 ? 1 : 1 - (t - 0.9) / 0.1;

    return {
      transform: [{ translateX: x }, { translateY: y }, { scale: scale.value }],
      opacity,
    };
  });

  return (
    <Animated.View style={[styles.chip, animatedStyle]} pointerEvents="none">
      <Text style={styles.amount}>+{amount.toLocaleString()} DA</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  chip: {
    position: 'absolute',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    zIndex: 1000,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  amount: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
    fontVariant: ['tabular-nums'],
  },
});
