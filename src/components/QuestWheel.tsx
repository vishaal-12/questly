import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

import { WHEEL_SLICE_COLORS } from '@/constants/quests';
import { Radii, Spacing } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { pickNextWheelTemplate } from '@/services/wheelService';
import { SideQuestTemplate } from '@/types';

interface QuestWheelProps {
  templates: SideQuestTemplate[];
  recentTemplateIds: string[];
  onResult: (template: SideQuestTemplate, updatedRecentIds: string[]) => void;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
): string {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ');
}

function shortenLabel(text: string, maxLen = 14): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

export function QuestWheel({
  templates,
  recentTemplateIds,
  onResult,
}: QuestWheelProps) {
  const palette = useThemeColors();
  const [isSpinning, setIsSpinning] = useState(false);

  const screenWidth = Dimensions.get('window').width;
  const wheelSize = Math.min(310, Math.max(256, screenWidth - 64));
  const center = wheelSize / 2;
  const radius = center - 8;

  const rotation = useSharedValue(0);
  const pointerTilt = useSharedValue(0);

  const slices = useMemo(() => {
    if (templates.length === 0) return [];
    const sliceAngle = 360 / templates.length;
    return templates.map((item, idx) => {
      const centerAngle = idx * sliceAngle - 90;
      const startAngle = centerAngle - sliceAngle / 2;
      const endAngle = centerAngle + sliceAngle / 2;
      const path =
        templates.length === 1
          ? `M ${center} ${center} m -${radius}, 0 a ${radius},${radius} 0 1,0 ${radius * 2},0 a ${radius},${radius} 0 1,0 -${radius * 2},0`
          : createSlicePath(center, center, radius, startAngle, endAngle);
      const textPos = polarToCartesian(center, center, radius * 0.62, centerAngle);
      return {
        item,
        path,
        color: item.color || WHEEL_SLICE_COLORS[idx % WHEEL_SLICE_COLORS.length],
        centerAngle,
        textPos,
      };
    });
  }, [center, radius, templates]);

  const finishSpin = (picked: SideQuestTemplate, updatedRecentIds: string[]) => {
    setIsSpinning(false);
    pointerTilt.set(
      withSequence(
        withSpring(-14, { damping: 8, stiffness: 300 }),
        withSpring(0, { damping: 12, stiffness: 200 }),
      ),
    );
    onResult(picked, updatedRecentIds);
  };

  const triggerSpin = () => {
    if (isSpinning || templates.length === 0) return;
    const pick = pickNextWheelTemplate(templates, recentTemplateIds);
    if (!pick) return;

    setIsSpinning(true);

    const sliceAngle = 360 / templates.length;
    const targetMod = (360 - ((pick.index * sliceAngle) % 360)) % 360;
    const currentMod = ((rotation.value % 360) + 360) % 360;
    let delta = targetMod - currentMod;
    if (delta <= 0) delta += 360;

    const jitter =
      templates.length > 1 ? pick.jitterRatio * sliceAngle * 0.34 : 0;
    const extraSpins = 5 * 360;
    const finalAngle = rotation.value + extraSpins + delta + jitter;

    pointerTilt.set(
      withSequence(
        withTiming(16, { duration: 180 }),
        withTiming(-10, { duration: 400 }),
        withTiming(12, { duration: 600 }),
        withTiming(0, { duration: 800 }),
      ),
    );

    rotation.set(
      withTiming(
        finalAngle,
        {
          duration: 3200,
          easing: Easing.out(Easing.cubic),
        },
        (finished) => {
          if (finished) {
            runOnJS(finishSpin)(pick.template, pick.updatedRecentIds);
          }
        },
      ),
    );
  };

  const swipeGesture = Gesture.Pan().onEnd((event) => {
    if (Math.abs(event.velocityX) > 120 || Math.abs(event.velocityY) > 120) {
      runOnJS(triggerSpin)();
    }
  });

  const tapGesture = Gesture.Tap().onEnd(() => {
    runOnJS(triggerSpin)();
  });

  const composedGesture = Gesture.Race(swipeGesture, tapGesture);

  const wheelAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const pointerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${pointerTilt.value}deg` }],
  }));

  return (
    <View style={styles.container}>
      {/* Top Pointer */}
      <Animated.View style={[styles.pointerWrap, pointerAnimStyle]}>
        <View
          style={[
            styles.pointerTriangle,
            {
              borderTopColor: palette.gold,
            },
          ]}
        />
        <View style={[styles.pointerCap, { backgroundColor: palette.gold }]} />
      </Animated.View>

      {/* Wheel Frame */}
      <GestureDetector gesture={composedGesture}>
        <View
          style={[
            styles.wheelOuterRing,
            {
              width: wheelSize + 18,
              height: wheelSize + 18,
              borderRadius: (wheelSize + 18) / 2,
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.primary + '66',
            },
          ]}>
          <Animated.View style={[{ width: wheelSize, height: wheelSize }, wheelAnimStyle]}>
            <Svg width={wheelSize} height={wheelSize}>
              <Circle
                cx={center}
                cy={center}
                r={radius + 4}
                fill="#0B0C12"
                stroke="#2E334D"
                strokeWidth={3}
              />
              <G>
                {slices.map((slice) => (
                  <G key={slice.item.id}>
                    <Path
                      d={slice.path}
                      fill={slice.color}
                      stroke="#0B0C12"
                      strokeWidth={2}
                    />
                    <SvgText
                      x={slice.textPos.x}
                      y={slice.textPos.y}
                      fill="#FFFFFF"
                      fontSize={templates.length > 10 ? 9.5 : 10.5}
                      fontWeight="700"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      transform={`rotate(${slice.centerAngle}, ${slice.textPos.x}, ${slice.textPos.y})`}>
                      {shortenLabel(slice.item.title, templates.length > 9 ? 11 : 14)}
                    </SvgText>
                  </G>
                ))}
              </G>
              <Circle
                cx={center}
                cy={center}
                r={26}
                fill="#11131C"
                stroke="#FBBF24"
                strokeWidth={3}
              />
            </Svg>
          </Animated.View>

          <View style={styles.hubBadge} pointerEvents="none">
            <Sparkles size={18} color={palette.gold} />
          </View>
        </View>
      </GestureDetector>

      <Pressable
        onPress={triggerSpin}
        disabled={isSpinning || templates.length === 0}
        style={({ pressed }) => [
          styles.spinBtnWrap,
          { opacity: isSpinning ? 0.7 : pressed ? 0.9 : 1 },
        ]}>
        <LinearGradient
          colors={palette.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.spinBtn}>
          <Sparkles size={18} color="#FFFFFF" />
          <Text style={styles.spinBtnText}>
            {isSpinning ? 'Spinning Quest Wheel…' : 'Spin for a Side Quest'}
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.lg,
  },
  pointerWrap: {
    alignItems: 'center',
    marginBottom: -22,
    zIndex: 10,
  },
  pointerCap: {
    width: 14,
    height: 14,
    borderRadius: 7,
    position: 'absolute',
    top: -6,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 24,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  wheelOuterRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },
  hubBadge: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinBtnWrap: {
    width: '100%',
  },
  spinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: Radii.lg,
  },
  spinBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
