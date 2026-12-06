import { useMemo } from 'react';

import { useQuestlyContext } from '@/context/QuestlyContext';
import {
  computeLast7DaysStats,
  computeLevelInfo,
  computeStreak,
  getLocalDateKey,
  isTaskForToday,
} from '@/services/taskService';

export function useTasks() {
  const {
    state,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    completeSideQuest,
  } = useQuestlyContext();

  const todayKey = getLocalDateKey();

  const derived = useMemo(() => {
    const todaysTasks = state.tasks.filter((t) => isTaskForToday(t, todayKey));
    const todaysPending = todaysTasks.filter((t) => !t.completed);
    const todaysCompleted = todaysTasks.filter((t) => t.completed);
    const allPending = state.tasks.filter((t) => !t.completed);
    const allCompleted = state.tasks.filter((t) => t.completed);

    const activeSideQuests = state.sideQuestHistory.filter((q) => q.status === 'active');
    const completedSideQuests = state.sideQuestHistory.filter(
      (q) => q.status === 'completed',
    );
    const completedTodaySideQuests = completedSideQuests.filter((q) =>
      q.completedAt ? q.completedAt.startsWith(todayKey) : false,
    );

    const totalCompletedToday =
      todaysCompleted.length + completedTodaySideQuests.length;

    const streak = computeStreak(state.tasks, state.sideQuestHistory);
    const last7Days = computeLast7DaysStats(state.tasks, state.sideQuestHistory);
    const levelInfo = computeLevelInfo(state.totalXp);

    return {
      tasks: state.tasks,
      todaysTasks,
      todaysPending,
      todaysCompleted,
      allPending,
      allCompleted,
      activeSideQuests,
      completedSideQuests,
      totalCompletedToday,
      streak,
      last7Days,
      levelInfo,
    };
  }, [state.tasks, state.sideQuestHistory, state.totalXp, todayKey]);

  return {
    ...derived,
    dailyTarget: state.settings.dailyTarget,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    completeSideQuest,
  };
}
