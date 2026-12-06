import { router } from 'expo-router';
import { ArrowLeft, Plus, Search, Sparkles, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TaskCard } from '@/components/TaskCard';
import { GoalModal } from '@/components/GoalModal';
import { TaskModal } from '@/components/TaskModal';
import { Radii, Spacing } from '@/constants/theme';
import { useGoals } from '@/hooks/useGoals';
import { useTasks } from '@/hooks/useTasks';
import { useThemeColors } from '@/hooks/useThemeColors';
import { isTaskForToday } from '@/services/taskService';

type TaskFilter = 'pending' | 'today' | 'completed' | 'all';

export default function TasksManagementScreen() {
  const palette = useThemeColors();
  const { tasks, createTask, toggleTaskCompletion } = useTasks();
  const { goals, goalMap, createGoal } = useGoals();

  const [filter, setFilter] = useState<TaskFilter>('pending');
  const [query, setQuery] = useState('');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (filter === 'pending' && t.completed) return false;
      if (filter === 'completed' && !t.completed) return false;
      if (filter === 'today' && !isTaskForToday(t)) return false;

      if (q) {
        const goalTitle = t.goalId ? goalMap.get(t.goalId)?.title ?? '' : '';
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          goalTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filter, goalMap, query, tasks]);

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <ArrowLeft size={19} color={palette.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: palette.text }]}>All Quest Tasks</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            {tasks.filter((t) => !t.completed).length} pending •{' '}
            {tasks.filter((t) => t.completed).length} completed
          </Text>
        </View>
        <Pressable
          onPress={() => setTaskModalOpen(true)}
          style={[styles.addBtn, { backgroundColor: palette.primary }]}>
          <Plus size={16} color="#FFFFFF" />
          <Text style={styles.addBtnText}>New</Text>
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Search size={16} color={palette.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tasks or goals…"
            placeholderTextColor={palette.textMuted}
            style={[styles.searchInput, { color: palette.text }]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <X size={16} color={palette.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={() => setGoalModalOpen(true)}
          style={[
            styles.goalPlanButton,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Sparkles size={16} color={palette.primary} />
          <Text style={[styles.goalPlanText, { color: palette.primary }]}>
            Plan a goal with task suggestions
          </Text>
        </Pressable>
      </View>

      {/* Filter Pills */}
      <View style={styles.filterRow}>
        {(
          [
            { key: 'pending', label: 'Pending' },
            { key: 'today', label: 'Today' },
            { key: 'completed', label: 'Completed' },
            { key: 'all', label: 'All' },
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
        contentContainerStyle={styles.list}>
        {filteredTasks.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <Text style={[styles.emptyTitle, { color: palette.text }]}>
              No matching tasks
            </Text>
            <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
              Try changing the filter or create a new quest task.
            </Text>
          </View>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              goal={task.goalId ? goalMap.get(task.goalId) : undefined}
              onToggle={toggleTaskCompletion}
              onPress={(id) => router.push(`/task/${id}`)}
            />
          ))
        )}
      </ScrollView>

      <TaskModal
        visible={taskModalOpen}
        goals={goals}
        onClose={() => setTaskModalOpen(false)}
        onCreate={(data) => createTask(data)}
      />

      <GoalModal
        visible={goalModalOpen}
        defaultType="main"
        onClose={() => setGoalModalOpen(false)}
        onSave={(data) => {
          if (data.id) return;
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
        }}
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
    gap: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 1,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  searchWrap: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  goalPlanButton: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
  },
  goalPlanText: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: 8,
    marginBottom: Spacing.sm,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.sm,
  },
  emptyCard: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
  },
});
