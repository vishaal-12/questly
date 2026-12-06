import {
  XP_PER_DAILY_TASK,
  XP_PER_MAIN_TASK,
  XP_PER_SIDE_TASK,
} from '@/constants/quests';
import {
  DailyStats,
  GoalProgress,
  SideQuest,
  Task,
  TaskType,
  UserGoal,
} from '@/types';

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToDateKey(days: number, from: Date = new Date()): string {
  const copy = new Date(from);
  copy.setDate(copy.getDate() + days);
  return getLocalDateKey(copy);
}

export function extractDateKey(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return getLocalDateKey(parsed);
}

export function isTaskForToday(task: Task, todayKey: string = getLocalDateKey()): boolean {
  const dueKey = extractDateKey(task.dueDate);
  const completedKey = extractDateKey(task.completedAt);
  if (dueKey === todayKey) return true;
  if (task.completed && completedKey === todayKey) return true;
  return false;
}

export function isTaskOverdue(task: Task, todayKey: string = getLocalDateKey()): boolean {
  if (task.completed) return false;
  const dueKey = extractDateKey(task.dueDate);
  if (!dueKey) return false;
  return dueKey < todayKey;
}

export function formatFriendlyDate(value: string | null | undefined): string {
  const key = extractDateKey(value);
  if (!key) return 'No date';

  const todayKey = getLocalDateKey();
  const tomorrowKey = addDaysToDateKey(1);
  const yesterdayKey = addDaysToDateKey(-1);

  if (key === todayKey) return 'Today';
  if (key === tomorrowKey) return 'Tomorrow';
  if (key === yesterdayKey) return 'Yesterday';

  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatDateRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Quest Journey';
  }
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const sameDay = sameMonth && start.getDate() === end.getDate();

  if (sameDay) {
    return end.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  if (sameMonth) {
    const month = start.toLocaleDateString(undefined, { month: 'short' });
    return `${month} ${start.getDate()}–${end.getDate()}, ${end.getFullYear()}`;
  }
  const startStr = start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const endStr = end.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${startStr} – ${endStr}`;
}

export function computeGoalProgress(goal: UserGoal, tasks: Task[]): GoalProgress {
  const goalTasks = tasks.filter((t) => t.goalId === goal.id);
  const totalTasks = goalTasks.length;
  const completedTasks = goalTasks.filter((t) => t.completed).length;

  let percentage = 0;
  if (totalTasks > 0) {
    percentage = Math.round((completedTasks / totalTasks) * 100);
  } else if (goal.completed) {
    percentage = 100;
  }

  return {
    goal,
    totalTasks,
    completedTasks,
    percentage,
  };
}

export function getXpForTaskType(taskType: TaskType): number {
  switch (taskType) {
    case 'main':
      return XP_PER_MAIN_TASK;
    case 'side':
      return XP_PER_SIDE_TASK;
    case 'daily':
    default:
      return XP_PER_DAILY_TASK;
  }
}

export interface LevelInfo {
  level: number;
  title: string;
  totalXp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progress: number;
}

const LEVEL_TITLES = [
  'Novice Seeker',
  'Task Apprentice',
  'Focus Ranger',
  'Quest Vanguard',
  'Discipline Knight',
  'Habit Tactician',
  'Mythic Strategist',
  'Grandmaster',
];

export function computeLevelInfo(totalXp: number): LevelInfo {
  const xpPerLevel = 200;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const xpIntoLevel = totalXp % xpPerLevel;
  const titleIndex = Math.min(level - 1, LEVEL_TITLES.length - 1);
  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    totalXp,
    xpIntoLevel,
    xpForNextLevel: xpPerLevel,
    progress: xpIntoLevel / xpPerLevel,
  };
}

export function computeStreak(tasks: Task[], sideQuests: SideQuest[]): number {
  const completedDates = new Set<string>();
  for (const t of tasks) {
    if (t.completed && t.completedAt) {
      const k = extractDateKey(t.completedAt);
      if (k) completedDates.add(k);
    }
  }
  for (const q of sideQuests) {
    if (q.completed && q.completedAt) {
      const k = extractDateKey(q.completedAt);
      if (k) completedDates.add(k);
    }
  }

  if (completedDates.size === 0) return 0;

  let streak = 0;
  const todayKey = getLocalDateKey();
  const yesterdayKey = addDaysToDateKey(-1);

  let cursorOffset = completedDates.has(todayKey)
    ? 0
    : completedDates.has(yesterdayKey)
      ? -1
      : null;

  if (cursorOffset === null) return 0;

  while (true) {
    const key = addDaysToDateKey(cursorOffset);
    if (completedDates.has(key)) {
      streak += 1;
      cursorOffset -= 1;
    } else {
      break;
    }
  }

  return streak;
}

export function computeLast7DaysStats(tasks: Task[], sideQuests: SideQuest[]): DailyStats[] {
  const counts = new Map<string, number>();

  for (const t of tasks) {
    if (t.completed && t.completedAt) {
      const k = extractDateKey(t.completedAt);
      if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }
  for (const q of sideQuests) {
    if (q.completed && q.completedAt) {
      const k = extractDateKey(q.completedAt);
      if (k) counts.set(k, (counts.get(k) ?? 0) + 1);
    }
  }

  const stats: DailyStats[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    const key = getLocalDateKey(d);
    const label =
      offset === 0
        ? 'Today'
        : d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3);
    stats.push({
      dateKey: key,
      label,
      completedCount: counts.get(key) ?? 0,
    });
  }
  return stats;
}
