import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_SIDE_QUEST_TEMPLATES } from '@/constants/quests';
import { AppSettings, QuestlyState, Task, UserGoal } from '@/types';

const STORAGE_KEY = 'questly:state:v1';
const CURRENT_SCHEMA_VERSION = 1;

export interface StorageAdapter {
  loadState(): Promise<QuestlyState>;
  saveState(state: QuestlyState): Promise<void>;
  clearState(): Promise<void>;
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  notificationsEnabled: true,
  dailyTarget: 4,
  hapticsEnabled: true,
  playerName: 'Adventurer',
};

function getTodayDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysKey(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createStarterState(): QuestlyState {
  const now = new Date().toISOString();
  const today = getTodayDateKey();

  const starterGoals: UserGoal[] = [
    {
      id: 'goal_main_placement',
      title: 'Get Placement Ready',
      description: 'Master DSA, SQL, and cloud fundamentals for top engineering interviews.',
      type: 'main',
      createdAt: now,
      deadline: addDaysKey(30),
      completed: false,
      xpReward: 500,
    },
    {
      id: 'goal_side_reading',
      title: 'Read 10 pages daily',
      description: 'Build a consistent reading habit across technical & non-fiction books.',
      type: 'side',
      createdAt: now,
      deadline: addDaysKey(14),
      completed: false,
      xpReward: 150,
    },
    {
      id: 'goal_side_fitness',
      title: 'Exercise for 20 minutes',
      description: 'Daily movement to keep energy and focus sharp.',
      type: 'side',
      createdAt: now,
      deadline: addDaysKey(14),
      completed: false,
      xpReward: 150,
    },
  ];

  const starterTasks: Task[] = [
    {
      id: 'task_starter_1',
      title: 'Solve 2 DSA problems',
      description: 'Focus on sliding window and binary search patterns.',
      goalId: 'goal_main_placement',
      completed: false,
      createdAt: now,
      completedAt: null,
      dueDate: today,
      taskType: 'main',
      reminderEnabled: true,
      reminderTime: '09:30',
      countedForMilestone: false,
    },
    {
      id: 'task_starter_2',
      title: 'Complete 1 SQL problem',
      description: 'Practice window functions and joins.',
      goalId: 'goal_main_placement',
      completed: false,
      createdAt: now,
      completedAt: null,
      dueDate: today,
      taskType: 'main',
      reminderEnabled: false,
      reminderTime: null,
      countedForMilestone: false,
    },
    {
      id: 'task_starter_3',
      title: 'Study cloud fundamentals',
      description: 'Review IAM, VPC networking, and serverless compute.',
      goalId: 'goal_main_placement',
      completed: false,
      createdAt: now,
      completedAt: null,
      dueDate: today,
      taskType: 'main',
      reminderEnabled: false,
      reminderTime: null,
      countedForMilestone: false,
    },
    {
      id: 'task_starter_4',
      title: 'Practice communication',
      description: 'Record a 3-minute mock behavioral answer.',
      goalId: 'goal_side_reading',
      completed: false,
      createdAt: now,
      completedAt: null,
      dueDate: today,
      taskType: 'side',
      reminderEnabled: false,
      reminderTime: null,
      countedForMilestone: false,
    },
    {
      id: 'task_starter_5',
      title: '20-minute evening stretch & walk',
      description: 'Step away from screens and reset posture.',
      goalId: 'goal_side_fitness',
      completed: false,
      createdAt: now,
      completedAt: null,
      dueDate: today,
      taskType: 'side',
      reminderEnabled: true,
      reminderTime: '18:00',
      countedForMilestone: false,
    },
  ];

  return {
    version: CURRENT_SCHEMA_VERSION,
    goals: starterGoals,
    tasks: starterTasks,
    sideQuestTemplates: DEFAULT_SIDE_QUEST_TEMPLATES,
    sideQuestHistory: [],
    recentWheelTemplateIds: [],
    milestones: [],
    milestoneProgress: 0,
    currentMilestoneStartedAt: now,
    nextMilestoneNumber: 1,
    pendingMilestone: null,
    totalXp: 0,
    settings: DEFAULT_SETTINGS,
  };
}

export function createEmptyState(): QuestlyState {
  const now = new Date().toISOString();
  return {
    version: CURRENT_SCHEMA_VERSION,
    goals: [],
    tasks: [],
    sideQuestTemplates: DEFAULT_SIDE_QUEST_TEMPLATES,
    sideQuestHistory: [],
    recentWheelTemplateIds: [],
    milestones: [],
    milestoneProgress: 0,
    currentMilestoneStartedAt: now,
    nextMilestoneNumber: 1,
    pendingMilestone: null,
    totalXp: 0,
    settings: DEFAULT_SETTINGS,
  };
}

function hydrateState(raw: Partial<QuestlyState> | null): QuestlyState {
  if (!raw || typeof raw !== 'object') {
    return createStarterState();
  }
  const now = new Date().toISOString();
  const base = createEmptyState();
  return {
    version: CURRENT_SCHEMA_VERSION,
    goals: Array.isArray(raw.goals) ? raw.goals : base.goals,
    tasks: Array.isArray(raw.tasks) ? raw.tasks : base.tasks,
    sideQuestTemplates:
      Array.isArray(raw.sideQuestTemplates) && raw.sideQuestTemplates.length > 0
        ? raw.sideQuestTemplates
        : DEFAULT_SIDE_QUEST_TEMPLATES,
    sideQuestHistory: Array.isArray(raw.sideQuestHistory) ? raw.sideQuestHistory : [],
    recentWheelTemplateIds: Array.isArray(raw.recentWheelTemplateIds)
      ? raw.recentWheelTemplateIds
      : [],
    milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
    milestoneProgress:
      typeof raw.milestoneProgress === 'number' && raw.milestoneProgress >= 0
        ? raw.milestoneProgress
        : 0,
    currentMilestoneStartedAt:
      typeof raw.currentMilestoneStartedAt === 'string' ? raw.currentMilestoneStartedAt : now,
    nextMilestoneNumber:
      typeof raw.nextMilestoneNumber === 'number' && raw.nextMilestoneNumber >= 1
        ? raw.nextMilestoneNumber
        : 1,
    pendingMilestone: raw.pendingMilestone ?? null,
    totalXp: typeof raw.totalXp === 'number' && raw.totalXp >= 0 ? raw.totalXp : 0,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(raw.settings ?? {}),
    },
  };
}

export const localStorageAdapter: StorageAdapter = {
  async loadState(): Promise<QuestlyState> {
    try {
      const json = await AsyncStorage.getItem(STORAGE_KEY);
      if (!json) {
        const starter = createStarterState();
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(starter));
        return starter;
      }
      const parsed = JSON.parse(json) as Partial<QuestlyState>;
      return hydrateState(parsed);
    } catch (error) {
      console.warn('Questly: Failed to load state from AsyncStorage, using starter state.', error);
      return createStarterState();
    }
  },

  async saveState(state: QuestlyState): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Questly: Failed to persist state to AsyncStorage.', error);
      throw error;
    }
  },

  async clearState(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Questly: Failed to clear AsyncStorage.', error);
      throw error;
    }
  },
};
