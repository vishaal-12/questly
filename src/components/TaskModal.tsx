import { Bell, Calendar, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { addDaysToDateKey, getLocalDateKey } from '@/services/taskService';
import { TaskType, UserGoal } from '@/types';

interface TaskModalProps {
  visible: boolean;
  goals: UserGoal[];
  defaultGoalId?: string | null;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    description: string;
    goalId: string | null;
    dueDate: string | null;
    taskType: TaskType;
    reminderEnabled: boolean;
    reminderTime: string | null;
  }) => void;
}

function TaskModalForm({
  goals,
  defaultGoalId = null,
  onClose,
  onCreate,
}: Omit<TaskModalProps, 'visible'>) {
  const palette = useThemeColors();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [goalId, setGoalId] = useState<string | null>(defaultGoalId ?? null);
  const [dueDate, setDueDate] = useState<string>(getLocalDateKey());
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter a quest task title.');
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

    onCreate({
      title: title.trim(),
      description: description.trim(),
      goalId,
      dueDate: cleanDue || null,
      taskType,
      reminderEnabled,
      reminderTime: reminderEnabled ? reminderTime.trim() || '09:00' : null,
    });
    onClose();
  };

  return (
    <View
      style={[
        styles.sheet,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: palette.text }]}>
          New Quest Task
        </Text>
        <Pressable onPress={onClose} hitSlop={10}>
          <X size={20} color={palette.textSecondary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: palette.textSecondary }]}>Task Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Solve 2 DSA problems"
          placeholderTextColor={palette.textMuted}
          style={[
            styles.input,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.text,
            },
          ]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>
          Notes (Optional)
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Details or success criteria..."
          placeholderTextColor={palette.textMuted}
          multiline
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
              color: palette.text,
            },
          ]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>
          Assign to Goal
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}>
          <Pressable
            onPress={() => setGoalId(null)}
            style={[
              styles.chip,
              {
                backgroundColor: !goalId
                  ? palette.successSoft
                  : palette.surfaceElevated,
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
                      : palette.surfaceElevated,
                    borderColor: selected ? accent : palette.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.chipText,
                    { color: selected ? accent : palette.textSecondary },
                  ]}>
                  {g.type === 'main' ? '★ ' : ''}
                  {g.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={[styles.label, { color: palette.textSecondary }]}>Due Date</Text>
        <View style={styles.chipRow}>
          {[
            { label: 'Today', val: getLocalDateKey() },
            { label: 'Tomorrow', val: addDaysToDateKey(1) },
            { label: '+3 Days', val: addDaysToDateKey(3) },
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
                    backgroundColor: active
                      ? palette.primarySoft
                      : palette.surfaceElevated,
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
            styles.dateInputRow,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
            },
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
            styles.reminderBox,
            {
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
            },
          ]}>
          <View style={styles.reminderTop}>
            <View style={styles.reminderLabelRow}>
              <Bell size={16} color={palette.warning} />
              <Text style={[styles.reminderLabel, { color: palette.text }]}>
                Quest Reminder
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
                  backgroundColor: palette.surface,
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
          <Text style={styles.saveBtnText}>Add Quest Task</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

export function TaskModal({
  visible,
  goals,
  defaultGoalId = null,
  onClose,
  onCreate,
}: TaskModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        {visible ? (
          <TaskModalForm
            key={defaultGoalId ?? 'none'}
            goals={goals}
            defaultGoalId={defaultGoalId}
            onClose={onClose}
            onCreate={onCreate}
          />
        ) : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  sheet: {
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    borderTopWidth: 1,
    padding: Spacing.xl,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  form: {
    gap: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  chipScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  chipRow: {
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
  dateInputRow: {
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
  reminderBox: {
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  reminderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reminderLabel: {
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
    paddingVertical: 14,
    borderRadius: Radii.md,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
