import React, { useEffect, useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const CONFETTI_COLORS = [
  '#8B5CF6',
  '#3B82F6',
  '#FBBF24',
  '#10B981',
  '#EC4899',
  '#06B6D4',
];

interface PieceConfig {
  id: number;
  startX: number;
  driftX: number;
  size: number;
  delay: number;
  duration: number;
  color: string;
  rotation: number;
}

function ConfettiPiece({
  piece,
  screenHeight,
}: {
  piece: PieceConfig;
  screenHeight: number;
}) {
  const translateY = useSharedValue(-30);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    translateY.value = withDelay(
      piece.delay,
      withTiming(screenHeight * 0.85, {
        duration: piece.duration,
        easing: Easing.out(Easing.quad),
      }),
    );
    translateX.value = withDelay(
      piece.delay,
      withTiming(piece.driftX, {
        duration: piece.duration,
        easing: Easing.inOut(Easing.sin),
      }),
    );
    rotate.value = withDelay(
      piece.delay,
      withTiming(piece.rotation, { duration: piece.duration }),
    );
    opacity.value = withDelay(
      piece.delay + piece.duration * 0.65,
      withTiming(0, { duration: piece.duration * 0.35 }),
    );
  }, [opacity, piece, rotate, screenHeight, translateX, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.piece,
        animStyle,
        {
          left: piece.startX,
          width: piece.size,
          height: piece.size * 1.4,
          backgroundColor: piece.color,
          borderRadius: 2,
        },
      ]}
    />
  );
}

export function ConfettiOverlay({ active }: { active: boolean }) {
  const { width, height } = Dimensions.get('window');

  const pieces = useMemo<PieceConfig[]>(() => {
    if (!active) return [];
    return Array.from({ length: 34 }).map((_, index) => ({
      id: index,
      startX: ((index + 0.5) / 34) * (width - 24) + (index % 3) * 8,
      driftX: (index % 2 === 0 ? 1 : -1) * (20 + (index % 5) * 14),
      size: 7 + (index % 4) * 2,
      delay: (index % 7) * 90,
      duration: 1800 + (index % 5) * 260,
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
      rotation: (index % 2 === 0 ? 1 : -1) * (240 + index * 25),
    }));
  }, [active, width]);

  if (!active) return null;

  return (
    <View style={styles.overlay} pointerEvents="none">
      {pieces.map((piece) => (
        <ConfettiPiece key={piece.id} piece={piece} screenHeight={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
    zIndex: 50,
  },
  piece: {
    position: 'absolute',
    top: -12,
  },
});
