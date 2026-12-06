export type GoalType = 'main' | 'side';

export type TaskType = 'main' | 'side' | 'daily';

export type ThemePreference = 'dark' | 'light';

export type SideQuestCategory =
  | 'Focus'
  | 'Wellness'
  | 'Learning'
  | 'Mindfulness'
  | 'Organization'
  | 'Fitness'
  | 'Custom';

export type SideQuestStatus = 'active' | 'completed' | 'skipped';

export interface UserGoal {
  id: string;
  title: string;
  description: string;
  type: GoalType;
  createdAt: string;
  deadline: string | null;
  completed: boolean;
  xpReward?: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  goalId: string | null;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
  dueDate: string | null;
  taskType: TaskType;
  reminderEnabled?: boolean;
  reminderTime?: string | null;
  countedForMilestone?: boolean;
}

export interface SideQuestTemplate {
  id: string;
  title: string;
  category: SideQuestCategory;
  isCustom: boolean;
  xpReward: number;
  color: string;
  createdAt: string;
}

export interface SideQuest {
  id: string;
  templateId: string;
  title: string;
  category: SideQuestCategory;
  status: SideQuestStatus;
  completed: boolean;
  createdAt: string;
  completedAt: string | null;
  xpReward: number;
  countedForMilestone?: boolean;
}

export interface MilestonePhoto {
  id: string;
  /** Relative path under Paths.document (e.g. questly_memories/milestone_1/photo_0.jpg) or web URI */
  relativePath: string;
  /** Fallback / web URI when Paths.document is unavailable */
  fallbackUri?: string;
  caption?: string;
  addedAt: string;
}

export interface Milestone {
  id: string;
  milestoneNumber: number;
  taskCount: number;
  photos: MilestonePhoto[];
  /** Relative path to rendered PNG collage under Paths.document */
  collageUri: string | null;
  collageFallbackUri?: string | null;
  title: string;
  createdAt: string;
  completedAt: string;
  collageGeneratedAt: string;
}

export interface PendingMilestone {
  milestoneNumber: number;
  taskCount: number;
  startedAt: string;
  reachedAt: string;
}

export interface AppSettings {
  theme: ThemePreference;
  notificationsEnabled: boolean;
  dailyTarget: number;
  hapticsEnabled: boolean;
  playerName: string;
}

export interface QuestlyState {
  version: number;
  goals: UserGoal[];
  tasks: Task[];
  sideQuestTemplates: SideQuestTemplate[];
  sideQuestHistory: SideQuest[];
  recentWheelTemplateIds: string[];
  milestones: Milestone[];
  milestoneProgress: number;
  currentMilestoneStartedAt: string;
  nextMilestoneNumber: number;
  pendingMilestone: PendingMilestone | null;
  totalXp: number;
  settings: AppSettings;
}

export interface GoalProgress {
  goal: UserGoal;
  totalTasks: number;
  completedTasks: number;
  percentage: number;
}

export interface DailyStats {
  dateKey: string;
  label: string;
  completedCount: number;
}
