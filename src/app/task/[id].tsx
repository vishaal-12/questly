import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  Calendar,
  CheckCircle2,
  Circle,
  Save,
  Trash2,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Radii, Spacing } from '@/constants/theme';
import { useGoals } from '@/hooks/useGoals';
import { useTasks } from '@/hooks/useTasks';
import { useThemeColors } from '@/hooks/useThemeColors';
import { addDaysToDateKey, getLocalDateKey } from '@/services/taskService';
import { Task, TaskType, UserGoal } from '@/types';

function TaskEditorForm({
  task,
  goals,
  onSave,
  onDelete,
  onToggleComplete,
}: {
  task: Task;
  goals: UserGoal[];
  onSave: (patch: {
    title: string;
    description: string;
    goalId: string | null;
    dueDate: string | null;
    taskType: TaskType;
    reminderEnabled: boolean;
    reminderTime: string | null;
  }) => void;
  onDelete: () => void;
  onToggleComplete: () => void;
}) {
  const palette = useThemeColors();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [goalId, setGoalId] = useState<string | null>(task.goalId);
  const [dueDate, setDueDate] = useState(task.dueDate ?? '');
  const [reminderEnabled, setReminderEnabled] = useState(Boolean(task.reminderEnabled));
  const [reminderTime, setReminderTime] = useState(task.reminderTime ?? '09:00');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!title.trim()) {
      setError('Task title cannot be empty.');
      return;
    }
    const cleanDue = dueDate.trim();
    if (cleanDue && !/^\d{4}-\d{2}-\d{2}$/.test(cleanDue)) {
      setError('Due date must be YYYY-MM-DD or left blank.');
      return;
    }

    const selectedGoal = goals.find((g) => g.id === goalId);
    const taskType: TaskType = selectedGoal
      ? selectedGoal.type === 'main'
        ? 'main'
        : 'side'
      : 'daily';

    onSave({
      title: title.trim(),
      description: description.trim(),
      goalId,
      dueDate: cleanDue || null,
      taskType,
      reminderEnabled,
      reminderTime: reminderEnabled ? reminderTime.trim() || '09:00' : null,
    });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <ArrowLeft size={19} color={palette.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: palette.text }]}>Edit Quest Task</Text>
        <Pressable
          onPress={onDelete}
          style={[styles.deleteIconBtn, { backgroundColor: palette.dangerSoft }]}>
          <Trash2 size={18} color={palette.danger} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.form}
        keyboardShouldPersistTaps="handled">
        <Pressable
          onPress={onToggleComplete}
          style={[
            styles.statusCard,
            {
              backgroundColor: task.completed
                ? palette.successSoft
                : palette.surface,
              borderColor: task.completed ? palette.success : palette.border,
            },
          ]}>
          {task.completed ? (
            <CheckCircle2 size={22} color={palette.success} />
          ) : (
            <Circle size={22} color={palette.textMuted} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={[styles.statusTitle, { color: palette.text }]}>
              {task.completed ? 'Quest Completed' : 'Quest In Progress'}
            </Text>
            <Text style={[styles.statusSub, { color: palette.textSecondary }]}>
              Tap to {task.completed ? 'mark as pending' : 'complete & earn XP'}
            </Text>
          </View>
        </Pressable>

        <Text style={[styles.label, { color: palette.textSecondary }]}>Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Quest title"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              color: palette.text,
            },
          ]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>Notes</Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Add details or steps..."
          placeholderTextColor={palette.textMuted}
          multiline
          numberOfLines={4}
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: palette.surface,
              borderColor: palette.border,
              color: palette.text,
            },
          ]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>
          Assigned Goal
        </Text>
        <View style={styles.chipWrap}>
          <Pressable
            onPress={() => setGoalId(null)}
            style={[
              styles.chip,
              {
                backgroundColor: !goalId ? palette.successSoft : palette.surface,
                borderColor: !goalId ? palette.success : palette.border,
              },
            ]}>
            <Text
              style={[
                styles.chipText,
                { color: !goalId ? palette.success : palette.textSecondary },
              ]}>
              Daily Task
            </Text>
          </Pressable>
          {goals.map((g) => {
            const selected = goalId === g.id;
            const accent = g.type === 'main' ? palette.primary : palette.secondary;
            return (
              <Pressable
                key={g.id}
                onPress={() => setGoalId(g.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? g.type === 'main'
                        ? palette.primarySoft
                        : palette.secondarySoft
                      : palette.surface,
                    borderColor: selected ? accent : palette.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? accent : palette.textSecondary },
                  ]}>
                  {g.title}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.textSecondary }]}>Due Date</Text>
        <View style={styles.chipWrap}>
          {[
            { label: 'Today', val: getLocalDateKey() },
            { label: 'Tomorrow', val: addDaysToDateKey(1) },
            { label: '+7 Days', val: addDaysToDateKey(7) },
            { label: 'None', val: '' },
          ].map((opt) => {
            const active = dueDate === opt.val;
            return (
              <Pressable
                key={opt.label}
                onPress={() => setDueDate(opt.val)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? palette.primarySoft : palette.surface,
                    borderColor: active ? palette.primary : palette.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? palette.primary : palette.textSecondary },
                  ]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={[
            styles.dateRow,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Calendar size={16} color={palette.textMuted} />
          <TextInput
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={palette.textMuted}
            style={[styles.dateInput, { color: palette.text }]}
          />
        </View>

        <View
          style={[
            styles.reminderCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.reminderTop}>
            <View style={styles.reminderRow}>
              <Bell size={16} color={palette.warning} />
              <Text style={[styles.reminderText, { color: palette.text }]}>
                Reminder
              </Text>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
          {reminderEnabled ? (
            <TextInput
              value={reminderTime}
              onChangeText={setReminderTime}
              placeholder="09:00"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.timeInput,
                {
                  backgroundColor: palette.surfaceElevated,
                  borderColor: palette.border,
                  color: palette.text,
                },
              ]}
            />
          ) : null}
        </View>

        {error ? (
          <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text>
        ) : null}

        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: palette.primary }]}>
          <Save size={17} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>Save Task Changes</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const palette = useThemeColors();
  const { tasks, updateTask, deleteTask, toggleTaskCompletion } = useTasks();
  const { goals } = useGoals();

  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: palette.background }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backBtn,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <ArrowLeft size={19} color={palette.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: palette.text }]}>
            Task Not Found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <TaskEditorForm
        key={task.id}
        task={task}
        goals={goals}
        onToggleComplete={() => toggleTaskCompletion(task.id)}
        onSave={(patch) => {
          updateTask({ id: task.id, ...patch });
          router.back();
        }}
        onDelete={() => {
          Alert.alert('Delete Task', `Remove "${task.title}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => {
                deleteTask(task.id);
                router.back();
              },
            },
          ]);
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
    justifyContent: 'space-between',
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
  headerTitle: {
    flex: 1,
    fontSize: 19,
    fontWeight: '900',
  },
  deleteIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.sm,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.lg,
    borderWidth: 1,
    marginBottom: Spacing.xs,
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusSub: {
    fontSize: 12,
    marginTop: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  dateInput: {
    flex: 1,
    fontSize: 14,
  },
  reminderCard: {
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginTop: 4,
  },
  reminderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reminderText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeInput: {
    borderWidth: 1,
    borderRadius: Radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  saveBtn: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: Radii.md,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
