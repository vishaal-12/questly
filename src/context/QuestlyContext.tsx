import * as Haptics from 'expo-haptics';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';

import {
  CATEGORY_COLORS,
  MILESTONE_TARGET,
  WHEEL_SLICE_COLORS,
  XP_PER_MILESTONE,
} from '@/constants/quests';
import { clearPersistedMediaFiles } from '@/services/collageService';
import {
  createEmptyState,
  createStarterState,
  localStorageAdapter,
} from '@/services/storage';
import { createId, getXpForTaskType } from '@/services/taskService';
import {
  AppSettings,
  GoalType,
  Milestone,
  MilestonePhoto,
  QuestlyState,
  SideQuest,
  SideQuestCategory,
  SideQuestTemplate,
  Task,
  TaskType,
  UserGoal,
} from '@/types';

export interface CreateGoalInput {
  title: string;
  description?: string;
  type: GoalType;
  deadline?: string | null;
}

export interface UpdateGoalInput {
  id: string;
  title?: string;
  description?: string;
  type?: GoalType;
  deadline?: string | null;
  completed?: boolean;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  goalId?: string | null;
  dueDate?: string | null;
  taskType?: TaskType;
  reminderEnabled?: boolean;
  reminderTime?: string | null;
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  goalId?: string | null;
  dueDate?: string | null;
  taskType?: TaskType;
  reminderEnabled?: boolean;
  reminderTime?: string | null;
}

interface QuestlyContextValue {
  state: QuestlyState;
  isHydrated: boolean;
  isMilestoneModalOpen: boolean;
  openMilestoneModal: () => void;
  closeMilestoneModal: () => void;

  // Goals
  createGoal: (input: CreateGoalInput) => UserGoal;
  updateGoal: (input: UpdateGoalInput) => void;
  deleteGoal: (goalId: string, deleteAssociatedTasks?: boolean) => void;

  // Tasks
  createTask: (input: CreateTaskInput) => Task;
  updateTask: (input: UpdateTaskInput) => void;
  deleteTask: (taskId: string) => void;
  toggleTaskCompletion: (taskId: string) => void;

  // Side Quests & Wheel
  recordWheelPick: (templateId: string, updatedRecentIds: string[]) => void;
  acceptSideQuest: (template: SideQuestTemplate) => SideQuest;
  skipSideQuest: (template: SideQuestTemplate) => void;
  completeSideQuest: (sideQuestId: string) => void;
  deleteSideQuestHistoryItem: (sideQuestId: string) => void;
  addCustomSideQuestTemplate: (
    title: string,
    category: SideQuestCategory,
    xpReward?: number,
  ) => SideQuestTemplate;
  deleteCustomSideQuestTemplate: (templateId: string) => void;

  // Milestones & Collages
  completePendingMilestoneCollage: (params: {
    photos: MilestonePhoto[];
    collageUri: string | null;
    collageFallbackUri?: string | null;
    title?: string;
  }) => Milestone | null;
  updateMilestoneCollageUri: (
    milestoneId: string,
    collageUri: string,
    collageFallbackUri?: string | null,
  ) => void;

  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetAllData: (mode: 'starter' | 'empty') => Promise<void>;
}

const QuestlyContext = createContext<QuestlyContextValue | null>(null);

function triggerHaptic(enabled: boolean, kind: 'light' | 'success'): void {
  if (!enabled || Platform.OS === 'web') return;
  try {
    if (kind === 'success') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Ignore haptic errors on unsupported simulators
  }
}

function advanceMilestoneOnCompletion(
  prev: QuestlyState,
  nowIso: string,
): {
  milestoneProgress: number;
  pendingMilestone: QuestlyState['pendingMilestone'];
  shouldOpenModal: boolean;
  counted: boolean;
} {
  if (prev.pendingMilestone) {
    return {
      milestoneProgress: prev.milestoneProgress,
      pendingMilestone: prev.pendingMilestone,
      shouldOpenModal: false,
      counted: false,
    };
  }

  const nextProgress = Math.min(MILESTONE_TARGET, prev.milestoneProgress + 1);
  if (nextProgress >= MILESTONE_TARGET) {
    return {
      milestoneProgress: MILESTONE_TARGET,
      pendingMilestone: {
        milestoneNumber: prev.nextMilestoneNumber,
        taskCount: MILESTONE_TARGET,
        startedAt: prev.currentMilestoneStartedAt,
        reachedAt: nowIso,
      },
      shouldOpenModal: true,
      counted: true,
    };
  }

  return {
    milestoneProgress: nextProgress,
    pendingMilestone: null,
    shouldOpenModal: false,
    counted: true,
  };
}

export function QuestlyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<QuestlyState>(() => createEmptyState());
  const [isHydrated, setIsHydrated] = useState(false);
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);

  const persistQueueRef = useRef<Promise<void>>(Promise.resolve());

  const enqueuePersist = useCallback((nextState: QuestlyState) => {
    persistQueueRef.current = persistQueueRef.current
      .then(() => localStorageAdapter.saveState(nextState))
      .catch((err) => {
        console.error('Questly: Persist queue error', err);
      });
  }, []);

  const updateState = useCallback(
    (updater: (prev: QuestlyState) => QuestlyState) => {
      setState((prev) => {
        const next = updater(prev);
        enqueuePersist(next);
        return next;
      });
    },
    [enqueuePersist],
  );

  useEffect(() => {
    let mounted = true;
    localStorageAdapter.loadState().then((loaded) => {
      if (!mounted) return;
      setState(loaded);
      setIsHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const openMilestoneModal = useCallback(() => {
    setIsMilestoneModalOpen(true);
  }, []);

  const closeMilestoneModal = useCallback(() => {
    setIsMilestoneModalOpen(false);
  }, []);

  const createGoal = useCallback(
    (input: CreateGoalInput): UserGoal => {
      const now = new Date().toISOString();
      const newGoal: UserGoal = {
        id: createId('goal'),
        title: input.title.trim(),
        description: (input.description ?? '').trim(),
        type: input.type,
        createdAt: now,
        deadline: input.deadline ?? null,
        completed: false,
        xpReward: input.type === 'main' ? 500 : 150,
      };
      updateState((prev) => ({
        ...prev,
        goals: [newGoal, ...prev.goals],
      }));
      return newGoal;
    },
    [updateState],
  );

  const updateGoal = useCallback(
    (input: UpdateGoalInput) => {
      updateState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== input.id) return g;
          return {
            ...g,
            title: input.title !== undefined ? input.title.trim() : g.title,
            description:
              input.description !== undefined ? input.description.trim() : g.description,
            type: input.type !== undefined ? input.type : g.type,
            deadline: input.deadline !== undefined ? input.deadline : g.deadline,
            completed: input.completed !== undefined ? input.completed : g.completed,
          };
        }),
      }));
    },
    [updateState],
  );

  const deleteGoal = useCallback(
    (goalId: string, deleteAssociatedTasks = false) => {
      updateState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goalId),
        tasks: deleteAssociatedTasks
          ? prev.tasks.filter((t) => t.goalId !== goalId)
          : prev.tasks.map((t) =>
              t.goalId === goalId ? { ...t, goalId: null, taskType: 'daily' } : t,
            ),
      }));
    },
    [updateState],
  );

  const createTask = useCallback(
    (input: CreateTaskInput): Task => {
      const now = new Date().toISOString();
      const newTask: Task = {
        id: createId('task'),
        title: input.title.trim(),
        description: (input.description ?? '').trim(),
        goalId: input.goalId ?? null,
        completed: false,
        createdAt: now,
        completedAt: null,
        dueDate: input.dueDate ?? null,
        taskType: input.taskType ?? (input.goalId ? 'side' : 'daily'),
        reminderEnabled: Boolean(input.reminderEnabled),
        reminderTime: input.reminderTime ?? null,
        countedForMilestone: false,
      };
      updateState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
      return newTask;
    },
    [updateState],
  );

  const updateTask = useCallback(
    (input: UpdateTaskInput) => {
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== input.id) return t;
          return {
            ...t,
            title: input.title !== undefined ? input.title.trim() : t.title,
            description:
              input.description !== undefined ? input.description.trim() : t.description,
            goalId: input.goalId !== undefined ? input.goalId : t.goalId,
            dueDate: input.dueDate !== undefined ? input.dueDate : t.dueDate,
            taskType: input.taskType !== undefined ? input.taskType : t.taskType,
            reminderEnabled:
              input.reminderEnabled !== undefined
                ? input.reminderEnabled
                : t.reminderEnabled,
            reminderTime:
              input.reminderTime !== undefined ? input.reminderTime : t.reminderTime,
          };
        }),
      }));
    },
    [updateState],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      updateState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
    },
    [updateState],
  );

  const toggleTaskCompletion = useCallback(
    (taskId: string) => {
      let milestoneReachedNow = false;
      let hapticsEnabled = state.settings.hapticsEnabled;
      let wasCompleting = false;

      updateState((prev) => {
        hapticsEnabled = prev.settings.hapticsEnabled;
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target) return prev;

        const now = new Date().toISOString();
        const nextCompleted = !target.completed;
        wasCompleting = nextCompleted;
        const xpDelta = getXpForTaskType(target.taskType);

        if (nextCompleted) {
          const shouldCount = !target.countedForMilestone;
          const milestoneUpdate = shouldCount
            ? advanceMilestoneOnCompletion(prev, now)
            : {
                milestoneProgress: prev.milestoneProgress,
                pendingMilestone: prev.pendingMilestone,
                shouldOpenModal: false,
                counted: false,
              };

          if (milestoneUpdate.shouldOpenModal) {
            milestoneReachedNow = true;
          }

          return {
            ...prev,
            tasks: prev.tasks.map((t) =>
              t.id === taskId
                ? {
                    ...t,
                    completed: true,
                    completedAt: now,
                    countedForMilestone: t.countedForMilestone || milestoneUpdate.counted,
                  }
                : t,
            ),
            milestoneProgress: milestoneUpdate.milestoneProgress,
            pendingMilestone: milestoneUpdate.pendingMilestone,
            totalXp: prev.totalXp + xpDelta,
          };
        }

        // Uncompleting a task
        const canUndoCount =
          Boolean(target.countedForMilestone) &&
          !prev.pendingMilestone &&
          prev.milestoneProgress > 0;

        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  completed: false,
                  completedAt: null,
                  countedForMilestone: canUndoCount ? false : t.countedForMilestone,
                }
              : t,
          ),
          milestoneProgress: canUndoCount
            ? Math.max(0, prev.milestoneProgress - 1)
            : prev.milestoneProgress,
          totalXp: Math.max(0, prev.totalXp - xpDelta),
        };
      });

      if (milestoneReachedNow) {
        triggerHaptic(hapticsEnabled, 'success');
        setTimeout(() => setIsMilestoneModalOpen(true), 220);
      } else if (wasCompleting) {
        triggerHaptic(hapticsEnabled, 'light');
      }
    },
    [state.settings.hapticsEnabled, updateState],
  );

  const recordWheelPick = useCallback(
    (_templateId: string, updatedRecentIds: string[]) => {
      updateState((prev) => ({
        ...prev,
        recentWheelTemplateIds: updatedRecentIds,
      }));
    },
    [updateState],
  );

  const acceptSideQuest = useCallback(
    (template: SideQuestTemplate): SideQuest => {
      const now = new Date().toISOString();
      const quest: SideQuest = {
        id: createId('sq'),
        templateId: template.id,
        title: template.title,
        category: template.category,
        status: 'active',
        completed: false,
        createdAt: now,
        completedAt: null,
        xpReward: template.xpReward,
        countedForMilestone: false,
      };
      updateState((prev) => ({
        ...prev,
        sideQuestHistory: [quest, ...prev.sideQuestHistory],
      }));
      triggerHaptic(state.settings.hapticsEnabled, 'light');
      return quest;
    },
    [state.settings.hapticsEnabled, updateState],
  );

  const skipSideQuest = useCallback(
    (template: SideQuestTemplate) => {
      const now = new Date().toISOString();
      const skipped: SideQuest = {
        id: createId('sq'),
        templateId: template.id,
        title: template.title,
        category: template.category,
        status: 'skipped',
        completed: false,
        createdAt: now,
        completedAt: null,
        xpReward: template.xpReward,
        countedForMilestone: false,
      };
      updateState((prev) => ({
        ...prev,
        sideQuestHistory: [skipped, ...prev.sideQuestHistory],
      }));
    },
    [updateState],
  );

  const completeSideQuest = useCallback(
    (sideQuestId: string) => {
      let milestoneReachedNow = false;
      let hapticsEnabled = state.settings.hapticsEnabled;

      updateState((prev) => {
        hapticsEnabled = prev.settings.hapticsEnabled;
        const target = prev.sideQuestHistory.find((q) => q.id === sideQuestId);
        if (!target || target.completed) return prev;

        const now = new Date().toISOString();
        const milestoneUpdate = !target.countedForMilestone
          ? advanceMilestoneOnCompletion(prev, now)
          : {
              milestoneProgress: prev.milestoneProgress,
              pendingMilestone: prev.pendingMilestone,
              shouldOpenModal: false,
              counted: false,
            };

        if (milestoneUpdate.shouldOpenModal) {
          milestoneReachedNow = true;
        }

        return {
          ...prev,
          sideQuestHistory: prev.sideQuestHistory.map((q) =>
            q.id === sideQuestId
              ? {
                  ...q,
                  status: 'completed',
                  completed: true,
                  completedAt: now,
                  countedForMilestone: q.countedForMilestone || milestoneUpdate.counted,
                }
              : q,
          ),
          milestoneProgress: milestoneUpdate.milestoneProgress,
          pendingMilestone: milestoneUpdate.pendingMilestone,
          totalXp: prev.totalXp + target.xpReward,
        };
      });

      if (milestoneReachedNow) {
        triggerHaptic(hapticsEnabled, 'success');
        setTimeout(() => setIsMilestoneModalOpen(true), 220);
      } else {
        triggerHaptic(hapticsEnabled, 'success');
      }
    },
    [state.settings.hapticsEnabled, updateState],
  );

  const deleteSideQuestHistoryItem = useCallback(
    (sideQuestId: string) => {
      updateState((prev) => ({
        ...prev,
        sideQuestHistory: prev.sideQuestHistory.filter((q) => q.id !== sideQuestId),
      }));
    },
    [updateState],
  );

  const addCustomSideQuestTemplate = useCallback(
    (title: string, category: SideQuestCategory, xpReward = 25): SideQuestTemplate => {
      const now = new Date().toISOString();
      const colorIndex = state.sideQuestTemplates.length % WHEEL_SLICE_COLORS.length;
      const newTemplate: SideQuestTemplate = {
        id: createId('sqt'),
        title: title.trim(),
        category,
        isCustom: true,
        xpReward,
        color: CATEGORY_COLORS[category] || WHEEL_SLICE_COLORS[colorIndex],
        createdAt: now,
      };
      updateState((prev) => ({
        ...prev,
        sideQuestTemplates: [...prev.sideQuestTemplates, newTemplate],
      }));
      return newTemplate;
    },
    [state.sideQuestTemplates.length, updateState],
  );

  const deleteCustomSideQuestTemplate = useCallback(
    (templateId: string) => {
      updateState((prev) => ({
        ...prev,
        sideQuestTemplates: prev.sideQuestTemplates.filter(
          (t) => !(t.id === templateId && t.isCustom),
        ),
        recentWheelTemplateIds: prev.recentWheelTemplateIds.filter((id) => id !== templateId),
      }));
    },
    [updateState],
  );

  const completePendingMilestoneCollage = useCallback(
    (params: {
      photos: MilestonePhoto[];
      collageUri: string | null;
      collageFallbackUri?: string | null;
      title?: string;
    }): Milestone | null => {
      if (!state.pendingMilestone || params.photos.length === 0) {
        return null;
      }

      const now = new Date().toISOString();
      const createdMilestone: Milestone = {
        id: createId('milestone'),
        milestoneNumber: state.pendingMilestone.milestoneNumber,
        taskCount: state.pendingMilestone.taskCount,
        photos: params.photos,
        collageUri: params.collageUri,
        collageFallbackUri: params.collageFallbackUri ?? null,
        title: (params.title ?? 'My 10 Quest Memories').trim() || 'My 10 Quest Memories',
        createdAt: state.pendingMilestone.startedAt,
        completedAt: state.pendingMilestone.reachedAt,
        collageGeneratedAt: now,
      };

      updateState((prev) => {
        if (!prev.pendingMilestone) return prev;
        return {
          ...prev,
          milestones: [createdMilestone, ...prev.milestones],
          milestoneProgress: 0,
          pendingMilestone: null,
          currentMilestoneStartedAt: now,
          nextMilestoneNumber: prev.nextMilestoneNumber + 1,
          totalXp: prev.totalXp + XP_PER_MILESTONE,
        };
      });

      triggerHaptic(state.settings.hapticsEnabled, 'success');
      setIsMilestoneModalOpen(false);
      return createdMilestone;
    },
    [state.pendingMilestone, state.settings.hapticsEnabled, updateState],
  );

  const updateMilestoneCollageUri = useCallback(
    (milestoneId: string, collageUri: string, collageFallbackUri?: string | null) => {
      updateState((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) =>
          m.id === milestoneId
            ? {
                ...m,
                collageUri,
                collageFallbackUri: collageFallbackUri ?? m.collageFallbackUri,
              }
            : m,
        ),
      }));
    },
    [updateState],
  );

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      updateState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
        },
      }));
    },
    [updateState],
  );

  const resetAllData = useCallback(
    async (mode: 'starter' | 'empty') => {
      await clearPersistedMediaFiles(state.milestones);
      const fresh = mode === 'starter' ? createStarterState() : createEmptyState();
      setState(fresh);
      setIsMilestoneModalOpen(false);
      await localStorageAdapter.saveState(fresh);
    },
    [state.milestones],
  );

  const value = useMemo<QuestlyContextValue>(
    () => ({
      state,
      isHydrated,
      isMilestoneModalOpen,
      openMilestoneModal,
      closeMilestoneModal,
      createGoal,
      updateGoal,
      deleteGoal,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskCompletion,
      recordWheelPick,
      acceptSideQuest,
      skipSideQuest,
      completeSideQuest,
      deleteSideQuestHistoryItem,
      addCustomSideQuestTemplate,
      deleteCustomSideQuestTemplate,
      completePendingMilestoneCollage,
      updateMilestoneCollageUri,
      updateSettings,
      resetAllData,
    }),
    [
      state,
      isHydrated,
      isMilestoneModalOpen,
      openMilestoneModal,
      closeMilestoneModal,
      createGoal,
      updateGoal,
      deleteGoal,
      createTask,
      updateTask,
      deleteTask,
      toggleTaskCompletion,
      recordWheelPick,
      acceptSideQuest,
      skipSideQuest,
      completeSideQuest,
      deleteSideQuestHistoryItem,
      addCustomSideQuestTemplate,
      deleteCustomSideQuestTemplate,
      completePendingMilestoneCollage,
      updateMilestoneCollageUri,
      updateSettings,
      resetAllData,
    ],
  );

  return <QuestlyContext.Provider value={value}>{children}</QuestlyContext.Provider>;
}

export function useQuestlyContext(): QuestlyContextValue {
  const ctx = useContext(QuestlyContext);
  if (!ctx) {
    throw new Error('useQuestlyContext must be used inside QuestlyProvider');
  }
  return ctx;
}
