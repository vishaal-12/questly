import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ChevronRight,
  Compass,
  Flame,
  Images,
  ListTodo,
  Plus,
  Settings,
  Sparkles,
  Swords,
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GoalCard } from '@/components/GoalCard';
import { GoalModal } from '@/components/GoalModal';
import { MilestoneCard } from '@/components/MilestoneCard';
import { ProgressRing } from '@/components/ProgressRing';
import { TaskCard } from '@/components/TaskCard';
import { TaskModal } from '@/components/TaskModal';
import { Radii, Spacing } from '@/constants/theme';
import { useQuestlyContext } from '@/context/QuestlyContext';
import { useGoals } from '@/hooks/useGoals';
import { useMilestones } from '@/hooks/useMilestones';
import { useTasks } from '@/hooks/useTasks';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function DashboardScreen() {
  const palette = useThemeColors();
  const { state } = useQuestlyContext();
  const {
    todaysPending,
    todaysCompleted,
    activeSideQuests,
    totalCompletedToday,
    dailyTarget,
    streak,
    levelInfo,
    createTask,
    toggleTaskCompletion,
    completeSideQuest,
  } = useTasks();

  const {
    goals,
    primaryMainGoalProgress,
    sideGoalsProgress,
    goalMap,
    createGoal,
    updateGoal,
  } = useGoals();

  const {
    milestones,
    milestoneProgress,
    milestoneTarget,
    nextMilestoneNumber,
    pendingMilestone,
    openMilestoneModal,
  } = useMilestones();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskDefaultGoalId, setTaskDefaultGoalId] = useState<string | null>(null);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingMainGoal, setEditingMainGoal] = useState(false);

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const dailyPct =
    dailyTarget > 0 ? Math.min(100, Math.round((totalCompletedToday / dailyTarget) * 100)) : 0;

  const openNewTask = (goalId: string | null = null) => {
    setTaskDefaultGoalId(goalId);
    setIsTaskModalOpen(true);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {/* 1. Greeting & Level Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dateText, { color: palette.primary }]}>
              {todayFormatted.toUpperCase()}
            </Text>
            <Text style={[styles.greetingTitle, { color: palette.text }]}>
              Your next level starts today.
            </Text>
            <Text style={[styles.greetingSub, { color: palette.textSecondary }]}>
              {state.settings.playerName} • Lv.{levelInfo.level} {levelInfo.title}
            </Text>
          </View>

          <Pressable
            onPress={() => router.push('/settings')}
            style={[
              styles.settingsBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}>
            <Settings size={20} color={palette.text} />
          </Pressable>
        </View>

        {/* 2. Daily Completion Statistics Bar */}
        <View
          style={[
            styles.statsStrip,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.statLeft}>
            <ProgressRing
              progress={dailyPct}
              size={58}
              strokeWidth={6}
              label={`${totalCompletedToday}/${dailyTarget}`}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.statTitle, { color: palette.text }]}>
                Daily Quest Target
              </Text>
              <Text style={[styles.statSub, { color: palette.textSecondary }]}>
                {totalCompletedToday >= dailyTarget
                  ? 'Daily target achieved!'
                  : `${dailyTarget - totalCompletedToday} more to hit today's goal`}
              </Text>
            </View>
          </View>

          <View style={styles.statBadges}>
            <View style={[styles.miniStatPill, { backgroundColor: palette.warningSoft }]}>
              <Flame size={13} color={palette.warning} />
              <Text style={[styles.miniStatText, { color: palette.warning }]}>
                {streak}d
              </Text>
            </View>
            <View style={[styles.miniStatPill, { backgroundColor: palette.goldSoft }]}>
              <Sparkles size={13} color={palette.gold} />
              <Text style={[styles.miniStatText, { color: palette.gold }]}>
                {state.totalXp} XP
              </Text>
            </View>
          </View>
        </View>

        {/* 3. Main Goal Progress Card */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Main Goal</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/goals')}
            style={styles.sectionLinkRow}>
            <Text style={[styles.sectionLink, { color: palette.primary }]}>All Goals</Text>
            <ChevronRight size={14} color={palette.primary} />
          </Pressable>
        </View>

        {primaryMainGoalProgress ? (
          <GoalCard
            progress={primaryMainGoalProgress}
            variant="hero"
            onPress={() => router.push('/(tabs)/goals')}
            onAddTask={() => openNewTask(primaryMainGoalProgress.goal.id)}
            onEdit={() => {
              setEditingMainGoal(true);
              setIsGoalModalOpen(true);
            }}
          />
        ) : (
          <Pressable
            onPress={() => {
              setEditingMainGoal(false);
              setIsGoalModalOpen(true);
            }}
            style={[
              styles.emptyCard,
              { backgroundColor: palette.surface, borderColor: palette.primary + '55' },
            ]}>
            <Swords size={24} color={palette.primary} />
            <Text style={[styles.emptyTitle, { color: palette.text }]}>
              Define Your Main Goal
            </Text>
            <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
              Set your #1 mission (e.g., Get Placement Ready) and break it into tasks.
            </Text>
          </Pressable>
        )}

        {/* 4. 10-Task Milestone Progress */}
        <MilestoneCard
          progress={milestoneProgress}
          target={milestoneTarget}
          nextMilestoneNumber={nextMilestoneNumber}
          pendingMilestone={pendingMilestone}
          onPressUploadPhotos={openMilestoneModal}
        />

        {/* 5. Today's Tasks Overview */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Today&apos;s Tasks ({todaysPending.length} left)
          </Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push('/tasks')}
              style={styles.sectionLinkRow}>
              <ListTodo size={14} color={palette.secondary} />
              <Text style={[styles.sectionLink, { color: palette.secondary }]}>
                Manage All
              </Text>
            </Pressable>
            <Pressable
              onPress={() => openNewTask(null)}
              style={[styles.addChip, { backgroundColor: palette.primary }]}>
              <Plus size={13} color="#FFFFFF" />
              <Text style={styles.addChipText}>Task</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.listGap}>
          {todaysPending.length === 0 && todaysCompleted.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <Text style={[styles.emptyTitle, { color: palette.text }]}>
                No tasks scheduled for today
              </Text>
              <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
                Tap + Task above to add a quest to your day.
              </Text>
            </View>
          ) : (
            <>
              {todaysPending.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  goal={task.goalId ? goalMap.get(task.goalId) : undefined}
                  onToggle={toggleTaskCompletion}
                  onPress={(id) => router.push(`/task/${id}`)}
                />
              ))}
              {todaysCompleted.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  goal={task.goalId ? goalMap.get(task.goalId) : undefined}
                  onToggle={toggleTaskCompletion}
                  onPress={(id) => router.push(`/task/${id}`)}
                />
              ))}
            </>
          )}
        </View>

        {/* 6. Side Quest Spinning Wheel Entry Point */}
        <Pressable onPress={() => router.push('/(tabs)/quests')}>
          <LinearGradient
            colors={['#251B4A', '#17254C']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.wheelBanner, { borderColor: palette.secondary + '66' }]}>
            <View style={[styles.wheelIconWrap, { backgroundColor: palette.secondarySoft }]}>
              <Compass size={22} color="#60A5FA" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.wheelKicker}>SIDE QUEST WHEEL</Text>
              <Text style={styles.wheelTitle}>
                Spin the wheel and discover your next challenge!
              </Text>
            </View>
            <ChevronRight size={18} color="#93C5FD" />
          </LinearGradient>
        </Pressable>

        {activeSideQuests.length > 0 ? (
          <View
            style={[
              styles.activeQuestCard,
              { backgroundColor: palette.surface, borderColor: palette.secondary + '66' },
            ]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.activeQuestLabel, { color: palette.secondary }]}>
                ACTIVE SIDE QUEST
              </Text>
              <Text style={[styles.activeQuestTitle, { color: palette.text }]}>
                {activeSideQuests[0].title}
              </Text>
            </View>
            <Pressable
              onPress={() => completeSideQuest(activeSideQuests[0].id)}
              style={[styles.completeBtn, { backgroundColor: palette.success }]}>
              <Text style={styles.completeBtnText}>Complete</Text>
            </Pressable>
          </View>
        ) : null}

        {/* 7. Side Goals Section */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>Side Goals</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/goals')}
            style={styles.sectionLinkRow}>
            <Text style={[styles.sectionLink, { color: palette.secondary }]}>
              View All ({sideGoalsProgress.length})
            </Text>
            <ChevronRight size={14} color={palette.secondary} />
          </Pressable>
        </View>

        <View style={styles.listGap}>
          {sideGoalsProgress.slice(0, 2).map((gp) => (
            <GoalCard
              key={gp.goal.id}
              progress={gp}
              onPress={() => router.push('/(tabs)/goals')}
              onAddTask={() => openNewTask(gp.goal.id)}
            />
          ))}
        </View>

        {/* 8. Recent Memories Preview */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Recent Memories
          </Text>
          <Pressable
            onPress={() => router.push('/(tabs)/memories')}
            style={styles.sectionLinkRow}>
            <Text style={[styles.sectionLink, { color: palette.primary }]}>Gallery</Text>
            <ChevronRight size={14} color={palette.primary} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/memories')}
          style={[
            styles.memoryPreview,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={[styles.memoryIcon, { backgroundColor: palette.primarySoft }]}>
            <Images size={20} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.memoryTitle, { color: palette.text }]}>
              {milestones.length > 0
                ? `${milestones.length} Milestone ${milestones.length === 1 ? 'Collage' : 'Collages'} Saved`
                : 'No Milestone Collages Yet'}
            </Text>
            <Text style={[styles.memorySub, { color: palette.textSecondary }]}>
              {milestones.length > 0
                ? `Latest: ${milestones[0].title} (#${milestones[0].milestoneNumber})`
                : 'Complete 10 tasks to craft your first photo memory collage.'}
            </Text>
          </View>
          <ChevronRight size={16} color={palette.textMuted} />
        </Pressable>
      </ScrollView>

      <TaskModal
        visible={isTaskModalOpen}
        goals={goals}
        defaultGoalId={taskDefaultGoalId}
        onClose={() => setIsTaskModalOpen(false)}
        onCreate={(data) => createTask(data)}
      />

      <GoalModal
        visible={isGoalModalOpen}
        initialGoal={editingMainGoal ? primaryMainGoalProgress?.goal ?? null : null}
        defaultType="main"
        onClose={() => setIsGoalModalOpen(false)}
        onSave={(data) => {
          if (data.id) {
            updateGoal({
              id: data.id,
              title: data.title,
              description: data.description,
              type: data.type,
              deadline: data.deadline,
            });
          } else {
            const goal = createGoal({
              title: data.title,
              description: data.description,
              type: data.type,
              deadline: data.deadline,
            });
            const taskType = data.type === 'main' ? 'main' : 'side';
            for (const task of data.tasks ?? []) {
              createTask({
                title: task.title,
                description: task.description,
                goalId: goal.id,
                taskType,
              });
            }
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  greetingTitle: {
    fontSize: 23,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  greetingSub: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsStrip: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  statLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  statSub: {
    fontSize: 12,
    marginTop: 2,
  },
  statBadges: {
    gap: 6,
    alignItems: 'flex-end',
  },
  miniStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  miniStatText: {
    fontSize: 11,
    fontWeight: '800',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sectionLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sectionLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  addChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  listGap: {
    gap: Spacing.sm,
  },
  emptyCard: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  wheelBanner: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  wheelIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelKicker: {
    color: '#93C5FD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  wheelTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  activeQuestCard: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  activeQuestLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  activeQuestTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  completeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  memoryPreview: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  memoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  memorySub: {
    fontSize: 12,
    marginTop: 2,
  },
});
