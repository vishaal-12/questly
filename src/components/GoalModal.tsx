import { Calendar, Check, Shield, Sparkles, Swords, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { useThemeColors } from '@/hooks/useThemeColors';
import { SuggestedTask, suggestTasksForGoal } from '@/services/aiService';
import { addDaysToDateKey } from '@/services/taskService';
import { GoalType, UserGoal } from '@/types';

interface GoalModalProps {
  visible: boolean;
  initialGoal?: UserGoal | null;
  defaultType?: GoalType;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    title: string;
    description: string;
    type: GoalType;
    deadline: string | null;
    tasks?: SuggestedTask[];
  }) => void;
}

const DEADLINE_PRESETS = [
  { label: '7 Days', days: 7 },
  { label: '14 Days', days: 14 },
  { label: '30 Days', days: 30 },
  { label: '90 Days', days: 90 },
];

function GoalModalForm({
  initialGoal,
  defaultType,
  onClose,
  onSave,
}: Omit<GoalModalProps, 'visible'> & { defaultType: GoalType }) {
  const palette = useThemeColors();
  const [title, setTitle] = useState(initialGoal?.title ?? '');
  const [description, setDescription] = useState(initialGoal?.description ?? '');
  const [type, setType] = useState<GoalType>(initialGoal?.type ?? defaultType);
  const [deadline, setDeadline] = useState<string>(
    initialGoal
      ? (initialGoal.deadline ?? '')
      : addDaysToDateKey(defaultType === 'main' ? 30 : 14),
  );
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestedTask[]>([]);
  const [selected, setSelected] = useState<boolean[]>([]);
  const [suggesting, setSuggesting] = useState(false);

  const handleSuggest = async () => {
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    setSuggesting(true);
    setError('');
    try {
      const tasks = await suggestTasksForGoal({
        title: title.trim(),
        description: description.trim(),
        type,
        deadline: deadline.trim() || null,
      });
      setSuggestions(tasks);
      setSelected(tasks.map(() => true));
    } catch (err) {
      setSuggestions([]);
      setSelected([]);
      setError(err instanceof Error ? err.message : 'Could not suggest tasks.');
    } finally {
      setSuggesting(false);
    }
  };

  const toggleSuggestion = (index: number) => {
    setSelected((prev) => prev.map((on, i) => (i === index ? !on : on)));
  };

  const handleSave = () => {
    if (!title.trim()) {
      setError('Please enter a goal title.');
      return;
    }
    const cleanDeadline = deadline.trim();
    if (cleanDeadline && !/^\d{4}-\d{2}-\d{2}$/.test(cleanDeadline)) {
      setError('Deadline must be in YYYY-MM-DD format or left blank.');
      return;
    }
    const tasks = suggestions.filter((_, index) => selected[index]);
    onSave({
      id: initialGoal?.id,
      title: title.trim(),
      description: description.trim(),
      type,
      deadline: cleanDeadline || null,
      ...(tasks.length > 0 ? { tasks } : {}),
    });
    onClose();
  };

  return (
    <View
      style={[
        styles.sheet,
        { backgroundColor: palette.surface, borderColor: palette.border },
      ]}>
      <View style={styles.sheetHeader}>
        <Text style={[styles.sheetTitle, { color: palette.text }]}>
          {initialGoal ? 'Edit Quest Goal' : 'Create New Goal'}
        </Text>
        <Pressable onPress={onClose} hitSlop={10}>
          <X size={20} color={palette.textSecondary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: palette.textSecondary }]}>Goal Type</Text>
        <View style={styles.segmentRow}>
          {(['main', 'side'] as const).map((option) => {
            const selected = type === option;
            const accent = option === 'main' ? palette.primary : palette.secondary;
            return (
              <Pressable
                key={option}
                onPress={() => setType(option)}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: selected
                      ? option === 'main'
                        ? palette.primarySoft
                        : palette.secondarySoft
                      : palette.surfaceElevated,
                    borderColor: selected ? accent : palette.border,
                  },
                ]}>
                {option === 'main' ? (
                  <Swords size={15} color={selected ? accent : palette.textMuted} />
                ) : (
                  <Shield size={15} color={selected ? accent : palette.textMuted} />
                )}
                <Text
                  style={[
                    styles.segmentText,
                    { color: selected ? accent : palette.textSecondary },
                  ]}>
                  {option === 'main' ? 'Main Goal' : 'Side Goal'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.textSecondary }]}>Title</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder={
            type === 'main'
              ? 'e.g., Get Placement Ready'
              : 'e.g., Read 10 pages daily'
          }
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
          Description (Optional)
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="What does victory look like?"
          placeholderTextColor={palette.textMuted}
          multiline
          numberOfLines={3}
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

        <Text style={[styles.label, { color: palette.textSecondary }]}>Deadline</Text>
        <View style={styles.presetRow}>
          {DEADLINE_PRESETS.map((preset) => {
            const val = addDaysToDateKey(preset.days);
            const active = deadline === val;
            return (
              <Pressable
                key={preset.label}
                onPress={() => setDeadline(val)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active
                      ? palette.primarySoft
                      : palette.surfaceElevated,
                    borderColor: active ? palette.primary : palette.border,
                  },
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? palette.primary : palette.textSecondary },
                  ]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setDeadline('')}
            style={[
              styles.presetChip,
              {
                backgroundColor: !deadline
                  ? palette.primarySoft
                  : palette.surfaceElevated,
                borderColor: !deadline ? palette.primary : palette.border,
              },
            ]}>
            <Text
              style={[
                styles.presetText,
                { color: !deadline ? palette.primary : palette.textSecondary },
              ]}>
              No Deadline
            </Text>
          </Pressable>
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
            value={deadline}
            onChangeText={setDeadline}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={palette.textMuted}
            style={[styles.dateInput, { color: palette.text }]}
          />
        </View>

        {!initialGoal ? (
          <Pressable
            onPress={handleSuggest}
            disabled={suggesting}
            style={[
              styles.suggestBtn,
              {
                backgroundColor: palette.surfaceElevated,
                borderColor: palette.border,
                opacity: suggesting ? 0.7 : 1,
              },
            ]}>
            {suggesting ? (
              <ActivityIndicator size="small" color={palette.primary} />
            ) : (
              <Sparkles size={16} color={palette.primary} />
            )}
            <Text style={[styles.suggestBtnText, { color: palette.primary }]}>
              {suggesting ? 'Suggesting tasks...' : 'Suggest tasks'}
            </Text>
          </Pressable>
        ) : null}

        {suggestions.length > 0 ? (
          <View style={styles.suggestionList}>
            <Text style={[styles.label, { color: palette.textSecondary }]}>
              Suggested tasks
            </Text>
            {suggestions.map((task, index) => {
              const on = selected[index];
              return (
                <Pressable
                  key={`${task.title}-${index}`}
                  onPress={() => toggleSuggestion(index)}
                  style={[
                    styles.suggestionRow,
                    {
                      backgroundColor: on ? palette.primarySoft : palette.surfaceElevated,
                      borderColor: on ? palette.primary : palette.border,
                    },
                  ]}>
                  <View
                    style={[
                      styles.checkBox,
                      {
                        backgroundColor: on ? palette.primary : 'transparent',
                        borderColor: on ? palette.primary : palette.textMuted,
                      },
                    ]}>
                    {on ? <Check size={12} color="#FFFFFF" /> : null}
                  </View>
                  <View style={styles.suggestionCopy}>
                    <Text style={[styles.suggestionTitle, { color: palette.text }]}>
                      {task.title}
                    </Text>
                    {task.description ? (
                      <Text style={[styles.suggestionBody, { color: palette.textSecondary }]}>
                        {task.description}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {error ? (
          <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text>
        ) : null}

        <Pressable
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: palette.primary }]}>
          <Text style={styles.saveBtnText}>
            {initialGoal ? 'Save Changes' : 'Create Goal'}
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

export function GoalModal({
  visible,
  initialGoal,
  defaultType = 'side',
  onClose,
  onSave,
}: GoalModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        {visible ? (
          <GoalModalForm
            key={initialGoal?.id ?? `new_${defaultType}`}
            initialGoal={initialGoal}
            defaultType={defaultType}
            onClose={onClose}
            onSave={onSave}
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
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sheetTitle: {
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
  segmentRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
  textArea: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  presetText: {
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
  suggestBtn: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  suggestBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  suggestionList: {
    gap: 8,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  checkBox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  suggestionCopy: {
    flex: 1,
    gap: 2,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  suggestionBody: {
    fontSize: 12,
    lineHeight: 17,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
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
