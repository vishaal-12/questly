import { LinearGradient } from 'expo-linear-gradient';
import { Award, Camera, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { PendingMilestone } from '@/types';

interface MilestoneCardProps {
  progress: number;
  target: number;
  nextMilestoneNumber: number;
  pendingMilestone: PendingMilestone | null;
  onPressUploadPhotos: () => void;
}

export function MilestoneCard({
  progress,
  target,
  nextMilestoneNumber,
  pendingMilestone,
  onPressUploadPhotos,
}: MilestoneCardProps) {
  const palette = useThemeColors();
  const isUnlocked = Boolean(pendingMilestone);
  const activeNumber = pendingMilestone?.milestoneNumber ?? nextMilestoneNumber;
  const ratio = Math.min(1, progress / target);

  return (
    <LinearGradient
      colors={
        isUnlocked
          ? ['#311B5E', '#1E295E']
          : palette.isDark
            ? ['#181B29', '#141724']
            : ['#FFFFFF', '#F5F3FF']
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.card,
        {
          borderColor: isUnlocked ? palette.gold + '88' : palette.border,
        },
      ]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: isUnlocked ? palette.goldSoft : palette.primarySoft,
              },
            ]}>
            <Award size={18} color={isUnlocked ? palette.gold : palette.primary} />
          </View>
          <View>
            <Text style={[styles.kicker, { color: isUnlocked ? palette.gold : palette.primary }]}>
              {isUnlocked
                ? `MILESTONE #${activeNumber} UNLOCKED`
                : `10-TASK CHALLENGE • #${activeNumber}`}
            </Text>
            <Text style={[styles.heading, { color: isUnlocked ? '#FFFFFF' : palette.text }]}>
              {isUnlocked
                ? 'Create your Memory Collage!'
                : `${progress}/${target} quests completed`}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.counterPill,
            {
              backgroundColor: isUnlocked ? palette.gold : palette.surfaceHighlight,
            },
          ]}>
          <Text
            style={[
              styles.counterText,
              { color: isUnlocked ? '#11131C' : palette.text },
            ]}>
            {progress}/{target}
          </Text>
        </View>
      </View>

      {/* 10-pip RPG charge meter */}
      <View style={styles.pipRow}>
        {Array.from({ length: target }).map((_, idx) => {
          const filled = idx < progress;
          return (
            <View
              key={idx}
              style={[
                styles.pip,
                {
                  backgroundColor: filled
                    ? isUnlocked
                      ? palette.gold
                      : palette.primary
                    : palette.isDark
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(15,23,42,0.1)',
                },
              ]}
            />
          );
        })}
      </View>

      {isUnlocked ? (
        <Pressable
          onPress={onPressUploadPhotos}
          style={({ pressed }) => [
            styles.ctaButton,
            { backgroundColor: palette.gold, opacity: pressed ? 0.9 : 1 },
          ]}>
          <Camera size={16} color="#11131C" />
          <Text style={styles.ctaText}>Upload Photos & Generate Collage</Text>
          <Sparkles size={14} color="#11131C" />
        </Pressable>
      ) : (
        <Text style={[styles.hintText, { color: palette.textSecondary }]}>
          Complete {Math.max(0, target - progress)} more{' '}
          {target - progress === 1 ? 'quest' : 'quests'} ({Math.round(ratio * 100)}%) to unlock your
          next scrapbook memory collage.
        </Text>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 1,
  },
  counterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  counterText: {
    fontSize: 12,
    fontWeight: '800',
  },
  pipRow: {
    flexDirection: 'row',
    gap: 5,
  },
  pip: {
    flex: 1,
    height: 7,
    borderRadius: Radii.pill,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radii.md,
  },
  ctaText: {
    color: '#11131C',
    fontSize: 13,
    fontWeight: '800',
  },
  hintText: {
    fontSize: 12,
    lineHeight: 17,
  },
});
