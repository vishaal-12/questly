import { MILESTONE_TARGET } from '@/constants/quests';
import { useQuestlyContext } from '@/context/QuestlyContext';

export function useMilestones() {
  const {
    state,
    isMilestoneModalOpen,
    openMilestoneModal,
    closeMilestoneModal,
    completePendingMilestoneCollage,
    updateMilestoneCollageUri,
  } = useQuestlyContext();

  return {
    milestones: state.milestones,
    milestoneProgress: state.milestoneProgress,
    milestoneTarget: MILESTONE_TARGET,
    currentMilestoneStartedAt: state.currentMilestoneStartedAt,
    nextMilestoneNumber: state.nextMilestoneNumber,
    pendingMilestone: state.pendingMilestone,
    isMilestoneModalOpen,
    openMilestoneModal,
    closeMilestoneModal,
    completePendingMilestoneCollage,
    updateMilestoneCollageUri,
  };
}
