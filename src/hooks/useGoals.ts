import { useMemo } from 'react';

import { useQuestlyContext } from '@/context/QuestlyContext';
import { computeGoalProgress } from '@/services/taskService';

export function useGoals() {
  const { state, createGoal, updateGoal, deleteGoal } = useQuestlyContext();

  const derived = useMemo(() => {
    const mainGoals = state.goals.filter((g) => g.type === 'main');
    const sideGoals = state.goals.filter((g) => g.type === 'side');

    const mainGoalsProgress = mainGoals.map((g) => computeGoalProgress(g, state.tasks));
    const sideGoalsProgress = sideGoals.map((g) => computeGoalProgress(g, state.tasks));

    const primaryMainGoalProgress =
      mainGoalsProgress.find((item) => !item.goal.completed) ??
      mainGoalsProgress[0] ??
      null;

    const goalMap = new Map(state.goals.map((g) => [g.id, g]));

    return {
      goals: state.goals,
      mainGoals,
      sideGoals,
      mainGoalsProgress,
      sideGoalsProgress,
      primaryMainGoalProgress,
      goalMap,
    };
  }, [state.goals, state.tasks]);

  return {
    ...derived,
    createGoal,
    updateGoal,
    deleteGoal,
  };
}
