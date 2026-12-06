import { router } from 'expo-router';
import { Plus, Shield, Swords } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoalCard } from '@/components/GoalCard';
import { GoalModal } from '@/components/GoalModal';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';
import { Radii, Spacing } from '@/constants/theme';
import { useGoals } from '@/hooks/useGoals';
import { useTasks } from '@/hooks/useTasks';
import { useThemeColors } from '@/hooks/useThemeColors';
import { GoalType, UserGoal } from '@/types';

type GoalFilter = 'all' | 'main' | 'side';

export default function GoalsScreen() {
  const palette = useThemeColors();
  const {
    goals,
    mainGoalsProgress,
    sideGoalsProgress,
    createGoal,
    updateGoal,
    deleteGoal,
  } = useGoals();
  const { tasks, createTask, toggleTaskCompletion } = useTasks();

  const [filter, setFilter] = useState<GoalFilter>('all');
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<UserGoal | null>(null);
  const [defaultGoalType, setDefaultGoalType] = useState<GoalType>('side');

  const [taskModalVisible, setTaskModalVisible] = useState(false);
  const [taskGoalId, setTaskGoalId] = useState<string | null>(null);
  const [expandedGoalIds, setExpandedGoalIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (goalId: string) => {
    setExpandedGoalIds((prev) => ({
      ...prev,
      [goalId]: !(prev[goalId] ?? true),
    }));
  };

  const openCreateGoal = (type: GoalType) => {
    setEditingGoal(null);
    setDefaultGoalType(type);
    setGoalModalVisible(true);
  };

  const openEditGoal = (goal: UserGoal) => {
    setEditingGoal(goal);
    setDefaultGoalType(goal.type);
    setGoalModalVisible(true);
  };

  const confirmDeleteGoal = (goal: UserGoal) => {
    Alert.alert(
      'Delete Goal',
      `Delete "${goal.title}"? Its tasks can stay as daily tasks or be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Keep Tasks',
          onPress: () => deleteGoal(goal.id, false),
        },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: () => deleteGoal(goal.id, true),
        },
      ],
    );
  };

  const renderGoalWithTasks = (
    progressItem: (typeof mainGoalsProgress)[number],
    isHero = false,
  ) => {
    const goalTasks = tasks.filter((t) => t.goalId === progressItem.goal.id);
    const expanded = expandedGoalIds[progressItem.goal.id] ?? true;

    return (
      <View key={progressItem.goal.id} style={styles.goalGroup}>
        <GoalCard
          progress={progressItem}
          variant={isHero ? 'hero' : 'compact'}
          onPress={() => toggleExpand(progressItem.goal.id)}
          onAddTask={() => {
            setTaskGoalId(progressItem.goal.id);
            setTaskModalVisible(true);
          }}
          onEdit={() => openEditGoal(progressItem.goal)}
          onDelete={() => confirmDeleteGoal(progressItem.goal)}
        />

        {expanded && goalTasks.length > 0 ? (
          <View style={styles.nestedTasks}>
            {goalTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTaskCompletion}
                onPress={(id) => router.push(`/task/${id}`)}
              />
            ))}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.title, { color: palette.text }]}>Quest Goals</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Main missions & supporting side objectives
          </Text>
        </View>
        <Pressable
          onPress={() => openCreateGoal(filter === 'main' ? 'main' : 'side')}
          style={[styles.addBtn, { backgroundColor: palette.primary }]}>
          <Plus size={16} color="#FFFFFF" />
          <Text style={styles.addBtnText}>New Goal</Text>
        </Pressable>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: 'All Goals' },
            { key: 'main', label: `Main (${mainGoalsProgress.length})` },
            { key: 'side', label: `Side (${sideGoalsProgress.length})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}>
              <Text
                style={[
                  styles.filterText,
                  { color: active ? '#FFFFFF' : palette.textSecondary },
                ]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {(filter === 'all' || filter === 'main') && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Swords size={16} color={palette.primary} />
                <Text style={[styles.sectionTitle, { color: palette.text }]}>
                  Main Goals
                </Text>
              </View>
              <Pressable onPress={() => openCreateGoal('main')}>
                <Text style={[styles.sectionAction, { color: palette.primary }]}>
                  + Add Main
                </Text>
              </Pressable>
            </View>

            {mainGoalsProgress.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}>
                <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
                  No main goal yet. Create your primary objective to track overall
                  progress.
                </Text>
              </View>
            ) : (
              mainGoalsProgress.map((gp, idx) => renderGoalWithTasks(gp, idx === 0))
            )}
          </View>
        )}

        {(filter === 'all' || filter === 'side') && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Shield size={16} color={palette.secondary} />
                <Text style={[styles.sectionTitle, { color: palette.text }]}>
                  Side Goals
                </Text>
              </View>
              <Pressable onPress={() => openCreateGoal('side')}>
                <Text style={[styles.sectionAction, { color: palette.secondary }]}>
                  + Add Side
                </Text>
              </Pressable>
            </View>

            {sideGoalsProgress.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}>
                <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
                  Add side goals like reading, workouts, or workspace habits.
                </Text>
              </View>
            ) : (
              sideGoalsProgress.map((gp) => renderGoalWithTasks(gp, false))
            )}
          </View>
        )}
      </ScrollView>

      <GoalModal
        visible={goalModalVisible}
        initialGoal={editingGoal}
        defaultType={defaultGoalType}
        onClose={() => setGoalModalVisible(false)}
        onSave={(data) => {
          if (data.id) {
            updateGoal({
              id: data.id,
              title: data.title,
              description: data.description,
              type: data.type,
              deadline: data.deadline,
            });
          } else {
            const goal = createGoal({
              title: data.title,
              description: data.description,
              type: data.type,
              deadline: data.deadline,
            });
            const taskType = data.type === 'main' ? 'main' : 'side';
            for (const task of data.tasks ?? []) {
              createTask({
                title: task.title,
                description: task.description,
                goalId: goal.id,
                taskType,
              });
            }
          }
        }}
      />

      <TaskModal
        visible={taskModalVisible}
        goals={goals}
        defaultGoalId={taskGoalId}
        onClose={() => setTaskModalVisible(false)}
        onCreate={(data) => createTask(data)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radii.pill,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '700',
  },
  goalGroup: {
    gap: Spacing.sm,
  },
  nestedTasks: {
    paddingLeft: Spacing.md,
    gap: Spacing.sm,
  },
  emptyBox: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
  },
});
