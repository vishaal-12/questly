import { Bell, Calendar, Check, ChevronRight, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { Radii, Spacing } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import {
  formatFriendlyDate,
  getXpForTaskType,
  isTaskOverdue,
} from '@/services/taskService';
import { Task, UserGoal } from '@/types';

interface TaskCardProps {
  task: Task;
  goal?: UserGoal;
  onToggle: (taskId: string) => void;
  onPress: (taskId: string) => void;
}

export function TaskCard({ task, goal, onToggle, onPress }: TaskCardProps) {
  const palette = useThemeColors();
  const scale = useSharedValue(1);

  const overdue = isTaskOverdue(task);
  const xp = getXpForTaskType(task.taskType);

  const checkAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleToggle = () => {
    scale.set(
      withSequence(
        withSpring(1.22, { damping: 10, stiffness: 320 }),
        withSpring(1, { damping: 14, stiffness: 260 }),
      ),
    );
    onToggle(task.id);
  };

  const accentColor =
    task.taskType === 'main'
      ? palette.primary
      : task.taskType === 'side'
        ? palette.secondary
        : palette.success;

  return (
    <Pressable
      onPress={() => onPress(task.id)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: task.completed ? palette.borderSubtle : palette.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <Pressable
        onPress={handleToggle}
        hitSlop={10}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        style={styles.checkboxHit}>
        <Animated.View
          style={[
            styles.checkbox,
            checkAnimStyle,
            {
              backgroundColor: task.completed ? accentColor : 'transparent',
              borderColor: task.completed ? accentColor : palette.textMuted,
            },
          ]}>
          {task.completed ? <Check size={14} color="#FFFFFF" strokeWidth={3} /> : null}
        </Animated.View>
      </Pressable>

      <View style={styles.body}>
        <Text
          numberOfLines={2}
          style={[
            styles.title,
            {
              color: task.completed ? palette.textMuted : palette.text,
              textDecorationLine: task.completed ? 'line-through' : 'none',
            },
          ]}>
          {task.title}
        </Text>

        <View style={styles.metaRow}>
          {goal ? (
            <View
              style={[
                styles.chip,
                {
                  backgroundColor:
                    goal.type === 'main' ? palette.primarySoft : palette.secondarySoft,
                },
              ]}>
              <Text
                numberOfLines={1}
                style={[
                  styles.chipText,
                  { color: goal.type === 'main' ? palette.primary : palette.secondary },
                ]}>
                {goal.title}
              </Text>
            </View>
          ) : null}

          {task.dueDate ? (
            <View style={styles.inlineMeta}>
              <Calendar
                size={12}
                color={overdue ? palette.danger : palette.textMuted}
              />
              <Text
                style={[
                  styles.metaText,
                  { color: overdue ? palette.danger : palette.textMuted },
                ]}>
                {formatFriendlyDate(task.dueDate)}
              </Text>
            </View>
          ) : null}

          {task.reminderEnabled && task.reminderTime ? (
            <View style={styles.inlineMeta}>
              <Bell size={12} color={palette.warning} />
              <Text style={[styles.metaText, { color: palette.warning }]}>
                {task.reminderTime}
              </Text>
            </View>
          ) : null}

          <View style={[styles.xpBadge, { backgroundColor: palette.goldSoft }]}>
            <Sparkles size={10} color={palette.gold} />
            <Text style={[styles.xpText, { color: palette.gold }]}>+{xp} XP</Text>
          </View>
        </View>
      </View>

      <ChevronRight size={16} color={palette.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    gap: Spacing.md,
  },
  checkboxHit: {
    padding: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    maxWidth: 150,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  xpText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
