import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressRing } from '@/components/ProgressRing';
import { Radii, Spacing } from '@/constants/theme';
import { useQuestlyContext } from '@/context/QuestlyContext';
import { useGoals } from '@/hooks/useGoals';
import { useMilestones } from '@/hooks/useMilestones';
import { useTasks } from '@/hooks/useTasks';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function StatisticsScreen() {
  const palette = useThemeColors();
  const { state } = useQuestlyContext();
  const {
    tasks,
    allCompleted,
    completedSideQuests,
    totalCompletedToday,
    dailyTarget,
    streak,
    last7Days,
    levelInfo,
  } = useTasks();
  const { mainGoalsProgress, sideGoalsProgress } = useGoals();
  const { milestones } = useMilestones();

  const maxDayCount = Math.max(
    1,
    dailyTarget,
    ...last7Days.map((d) => d.completedCount),
  );

  const mainTaskCompleted = tasks.filter(
    (t) => t.completed && t.taskType === 'main',
  ).length;
  const sideTaskCompleted = tasks.filter(
    (t) => t.completed && t.taskType === 'side',
  ).length;
  const dailyTaskCompleted = tasks.filter(
    (t) => t.completed && t.taskType === 'daily',
  ).length;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.title, { color: palette.text }]}>Adventure Stats</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Your RPG progression & daily momentum
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/settings')}
          style={[
            styles.settingsBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Settings size={19} color={palette.text} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {/* Level & XP Hero */}
        <LinearGradient
          colors={palette.gradientHero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.levelCard, { borderColor: palette.primary + '55' }]}>
          <View style={styles.levelTop}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.levelKicker, { color: palette.gold }]}>
                LEVEL {levelInfo.level} • {levelInfo.title.toUpperCase()}
              </Text>
              <Text style={[styles.levelName, { color: palette.text }]}>
                {state.settings.playerName}
              </Text>
              <Text style={[styles.levelXp, { color: palette.textSecondary }]}>
                {levelInfo.totalXp} Total XP • {levelInfo.xpIntoLevel}/
                {levelInfo.xpForNextLevel} XP to Lv.{levelInfo.level + 1}
              </Text>
            </View>
            <ProgressRing
              progress={Math.round(levelInfo.progress * 100)}
              size={76}
              strokeWidth={7}
              label={`Lv.${levelInfo.level}`}
            />
          </View>
        </LinearGradient>

        {/* Key Metrics Grid */}
        <View style={styles.kpiGrid}>
          <View
            style={[
              styles.kpiCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <Flame size={20} color={palette.warning} />
            <Text style={[styles.kpiValue, { color: palette.text }]}>{streak} days</Text>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              Active Streak
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <CheckCircle2 size={20} color={palette.success} />
            <Text style={[styles.kpiValue, { color: palette.text }]}>
              {totalCompletedToday}/{dailyTarget}
            </Text>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              Today&apos;s Target
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <Award size={20} color={palette.gold} />
            <Text style={[styles.kpiValue, { color: palette.text }]}>
              {milestones.length}
            </Text>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              10-Task Milestones
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <Compass size={20} color={palette.secondary} />
            <Text style={[styles.kpiValue, { color: palette.text }]}>
              {completedSideQuests.length}
            </Text>
            <Text style={[styles.kpiLabel, { color: palette.textSecondary }]}>
              Side Quests Won
            </Text>
          </View>
        </View>

        {/* Last 7 Days Chart */}
        <View
          style={[
            styles.chartCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: palette.text }]}>
              7-Day Completion Activity
            </Text>
            <Text style={[styles.chartSub, { color: palette.textMuted }]}>
              Tasks + Side Quests
            </Text>
          </View>

          <View style={styles.barsRow}>
            {last7Days.map((day) => {
              const barHeight = Math.max(
                8,
                Math.round((day.completedCount / maxDayCount) * 110),
              );
              const hitTarget = day.completedCount >= dailyTarget;
              return (
                <View key={day.dateKey} style={styles.barCol}>
                  <Text style={[styles.barValue, { color: palette.textSecondary }]}>
                    {day.completedCount}
                  </Text>
                  <View
                    style={[
                      styles.barTrack,
                      { backgroundColor: palette.surfaceHighlight },
                    ]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: barHeight,
                          backgroundColor: hitTarget
                            ? palette.success
                            : palette.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: palette.textMuted }]}>
                    {day.label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Breakdown Card */}
        <View
          style={[
            styles.breakdownCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: palette.text }]}>
              Quest Breakdown
            </Text>
            <Sparkles size={16} color={palette.primary} />
          </View>

          {[
            {
              label: 'Main Goal Tasks Completed',
              value: mainTaskCompleted,
              color: palette.primary,
            },
            {
              label: 'Side Goal Tasks Completed',
              value: sideTaskCompleted,
              color: palette.secondary,
            },
            {
              label: 'Daily Tasks Completed',
              value: dailyTaskCompleted,
              color: palette.success,
            },
            {
              label: 'Total Tasks Completed',
              value: allCompleted.length,
              color: palette.gold,
            },
            {
              label: 'Active Goals (Main + Side)',
              value: mainGoalsProgress.length + sideGoalsProgress.length,
              color: palette.text,
            },
          ].map((row) => (
            <View
              key={row.label}
              style={[
                styles.breakdownRow,
                { borderBottomColor: palette.borderSubtle },
              ]}>
              <View style={styles.breakdownLeft}>
                <Target size={14} color={row.color} />
                <Text style={[styles.breakdownLabel, { color: palette.textSecondary }]}>
                  {row.label}
                </Text>
              </View>
              <Text style={[styles.breakdownVal, { color: palette.text }]}>
                {row.value}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  levelCard: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  levelTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  levelKicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  levelName: {
    fontSize: 22,
    fontWeight: '900',
  },
  levelXp: {
    fontSize: 12,
    fontWeight: '600',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  kpiCard: {
    width: '48.5%',
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: 6,
  },
  kpiValue: {
    fontSize: 21,
    fontWeight: '900',
    marginTop: 2,
  },
  kpiLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartCard: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  chartSub: {
    fontSize: 12,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 156,
    paddingTop: Spacing.sm,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barValue: {
    fontSize: 11,
    fontWeight: '700',
  },
  barTrack: {
    width: 20,
    height: 110,
    borderRadius: Radii.pill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: Radii.pill,
  },
  barLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  breakdownCard: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  breakdownLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  breakdownVal: {
    fontSize: 15,
    fontWeight: '800',
  },
});
