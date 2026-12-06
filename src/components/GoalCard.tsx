import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, Edit3, Plus, Shield, Swords, Trash2 } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { formatFriendlyDate } from '@/services/taskService';
import { GoalProgress } from '@/types';

import { ProgressRing } from './ProgressRing';

interface GoalCardProps {
  progress: GoalProgress;
  variant?: 'hero' | 'compact';
  onPress?: () => void;
  onAddTask?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function GoalCard({
  progress,
  variant = 'compact',
  onPress,
  onAddTask,
  onEdit,
  onDelete,
}: GoalCardProps) {
  const palette = useThemeColors();
  const { goal, totalTasks, completedTasks, percentage } = progress;
  const isMain = goal.type === 'main';

  if (variant === 'hero') {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.94 }]}>
        <LinearGradient
          colors={palette.gradientHero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, { borderColor: palette.primary + '55' }]}>
          <View style={styles.heroHeader}>
            <View style={[styles.typeBadge, { backgroundColor: palette.primarySoft }]}>
              <Swords size={12} color={palette.primary} />
              <Text style={[styles.typeBadgeText, { color: palette.primary }]}>
                MAIN QUEST
              </Text>
            </View>
            {goal.deadline ? (
              <View style={styles.deadlineBadge}>
                <Calendar size={12} color={palette.textSecondary} />
                <Text style={[styles.deadlineText, { color: palette.textSecondary }]}>
                  Due {formatFriendlyDate(goal.deadline)}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.heroBody}>
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroTitle, { color: palette.text }]} numberOfLines={2}>
                {goal.title}
              </Text>
              {goal.description ? (
                <Text
                  style={[styles.heroDesc, { color: palette.textSecondary }]}
                  numberOfLines={2}>
                  {goal.description}
                </Text>
              ) : null}
              <Text style={[styles.taskCountText, { color: palette.textMuted }]}>
                {completedTasks} of {totalTasks} quest tasks completed
              </Text>
            </View>

            <ProgressRing
              progress={percentage}
              size={84}
              strokeWidth={8}
              sublabel="DONE"
            />
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${percentage}%`,
                  backgroundColor: palette.primary,
                },
              ]}
            />
          </View>

          {(onAddTask || onEdit) ? (
            <View style={styles.heroActions}>
              {onAddTask ? (
                <Pressable
                  onPress={onAddTask}
                  style={[styles.actionBtn, { backgroundColor: palette.primary }]}>
                  <Plus size={14} color="#FFFFFF" />
                  <Text style={styles.actionBtnPrimaryText}>Add Task</Text>
                </Pressable>
              ) : null}
              {onEdit ? (
                <Pressable
                  onPress={onEdit}
                  style={[
                    styles.actionBtn,
                    {
                      backgroundColor: palette.surfaceElevated,
                      borderColor: palette.border,
                      borderWidth: 1,
                    },
                  ]}>
                  <Edit3 size={14} color={palette.textSecondary} />
                  <Text style={[styles.actionBtnSecondaryText, { color: palette.text }]}>
                    Edit Goal
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </LinearGradient>
      </Pressable>
    );
  }

  const accent = isMain ? palette.primary : palette.secondary;
  const softAccent = isMain ? palette.primarySoft : palette.secondarySoft;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.compactCard,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}>
      <View style={styles.compactTop}>
        <View style={styles.compactTitleWrap}>
          <View style={[styles.smallIconWrap, { backgroundColor: softAccent }]}>
            {isMain ? (
              <Swords size={14} color={accent} />
            ) : (
              <Shield size={14} color={accent} />
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.compactTitle, { color: palette.text }]} numberOfLines={1}>
              {goal.title}
            </Text>
            <Text style={[styles.compactMeta, { color: palette.textMuted }]}>
              {completedTasks}/{totalTasks} tasks
              {goal.deadline ? ` • Due ${formatFriendlyDate(goal.deadline)}` : ''}
            </Text>
          </View>
        </View>

        <View style={styles.compactRight}>
          <Text style={[styles.percentPill, { color: accent, backgroundColor: softAccent }]}>
            {percentage}%
          </Text>
        </View>
      </View>

      {goal.description ? (
        <Text
          style={[styles.compactDesc, { color: palette.textSecondary }]}
          numberOfLines={2}>
          {goal.description}
        </Text>
      ) : null}

      <View style={[styles.progressTrack, { backgroundColor: palette.surfaceHighlight }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${percentage}%`,
              backgroundColor: accent,
            },
          ]}
        />
      </View>

      {(onAddTask || onEdit || onDelete) ? (
        <View style={styles.compactActions}>
          {onAddTask ? (
            <Pressable
              onPress={onAddTask}
              style={[styles.miniBtn, { backgroundColor: softAccent }]}>
              <Plus size={13} color={accent} />
              <Text style={[styles.miniBtnText, { color: accent }]}>Add Task</Text>
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }} />
          {onEdit ? (
            <Pressable onPress={onEdit} hitSlop={8} style={styles.iconAction}>
              <Edit3 size={15} color={palette.textSecondary} />
            </Pressable>
          ) : null}
          {onDelete ? (
            <Pressable onPress={onDelete} hitSlop={8} style={styles.iconAction}>
              <Trash2 size={15} color={palette.danger} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    gap: Spacing.md,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  deadlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deadlineText: {
    fontSize: 12,
    fontWeight: '600',
  },
  heroBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  heroTextCol: {
    flex: 1,
    gap: 4,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  taskCountText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  progressTrack: {
    height: 7,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radii.pill,
  },
  heroActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radii.md,
  },
  actionBtnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  actionBtnSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
  },
  compactCard: {
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  compactTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  compactTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  smallIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  compactMeta: {
    fontSize: 12,
    marginTop: 1,
  },
  compactDesc: {
    fontSize: 13,
    lineHeight: 18,
  },
  compactRight: {
    alignItems: 'flex-end',
  },
  percentPill: {
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  compactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 2,
  },
  miniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.sm,
  },
  miniBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  iconAction: {
    padding: 6,
  },
});
