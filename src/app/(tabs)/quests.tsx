import {
  Check,
  CheckCircle2,
  Compass,
  History,
  Plus,
  SkipForward,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { QuestWheel } from '@/components/QuestWheel';
import { CATEGORY_COLORS } from '@/constants/quests';
import { Radii, Spacing } from '@/constants/theme';
import { useQuestlyContext } from '@/context/QuestlyContext';
import { useThemeColors } from '@/hooks/useThemeColors';
import { formatFriendlyDate } from '@/services/taskService';
import { SideQuestCategory, SideQuestTemplate } from '@/types';

const CATEGORIES: SideQuestCategory[] = [
  'Focus',
  'Learning',
  'Fitness',
  'Wellness',
  'Mindfulness',
  'Organization',
  'Custom',
];

export default function QuestsScreen() {
  const palette = useThemeColors();
  const {
    state,
    recordWheelPick,
    acceptSideQuest,
    skipSideQuest,
    completeSideQuest,
    deleteSideQuestHistoryItem,
    addCustomSideQuestTemplate,
    deleteCustomSideQuestTemplate,
  } = useQuestlyContext();

  const [selectedTemplate, setSelectedTemplate] = useState<SideQuestTemplate | null>(null);
  const [resultModalOpen, setResultModalOpen] = useState(false);

  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customCategory, setCustomCategory] = useState<SideQuestCategory>('Custom');

  const activeQuests = state.sideQuestHistory.filter((q) => q.status === 'active');
  const pastQuests = state.sideQuestHistory.filter((q) => q.status !== 'active');

  const handleWheelResult = (
    template: SideQuestTemplate,
    updatedRecentIds: string[],
  ) => {
    recordWheelPick(template.id, updatedRecentIds);
    setSelectedTemplate(template);
    setResultModalOpen(true);
  };

  const handleAccept = () => {
    if (!selectedTemplate) return;
    acceptSideQuest(selectedTemplate);
    setResultModalOpen(false);
  };

  const handleSkip = () => {
    if (!selectedTemplate) return;
    skipSideQuest(selectedTemplate);
    setResultModalOpen(false);
  };

  const handleAddCustomQuest = () => {
    if (!customTitle.trim()) {
      Alert.alert('Side Quest', 'Please enter a side quest title.');
      return;
    }
    addCustomSideQuestTemplate(customTitle.trim(), customCategory, 25);
    setCustomTitle('');
    setCustomCategory('Custom');
    setCustomModalOpen(false);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.title, { color: palette.text }]}>Side Quests</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Spin the wheel for instant bonus quests
          </Text>
        </View>
        <Pressable
          onPress={() => setCustomModalOpen(true)}
          style={[styles.addBtn, { backgroundColor: palette.secondary }]}>
          <Plus size={15} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Custom</Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {/* Spinning Wheel */}
        <View
          style={[
            styles.wheelCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <QuestWheel
            templates={state.sideQuestTemplates}
            recentTemplateIds={state.recentWheelTemplateIds}
            onResult={handleWheelResult}
          />
          <Text style={[styles.wheelHint, { color: palette.textMuted }]}>
            Swipe or tap the wheel • Smart anti-repeat picks fresh quests
          </Text>
        </View>

        {/* Active Side Quests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Compass size={16} color={palette.secondary} />
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              Active Side Quests ({activeQuests.length})
            </Text>
          </View>

          {activeQuests.length === 0 ? (
            <View
              style={[
                styles.emptyBox,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}>
              <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
                No active side quests yet. Spin the wheel above and accept a challenge!
              </Text>
            </View>
          ) : (
            activeQuests.map((quest) => (
              <View
                key={quest.id}
                style={[
                  styles.activeQuestRow,
                  { backgroundColor: palette.surface, borderColor: palette.secondary + '55' },
                ]}>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.questMetaRow}>
                    <View
                      style={[
                        styles.catChip,
                        { backgroundColor: CATEGORY_COLORS[quest.category] + '28' },
                      ]}>
                      <Text
                        style={[
                          styles.catText,
                          { color: CATEGORY_COLORS[quest.category] },
                        ]}>
                        {quest.category}
                      </Text>
                    </View>
                    <Text style={[styles.xpText, { color: palette.gold }]}>
                      +{quest.xpReward} XP
                    </Text>
                  </View>
                  <Text style={[styles.questTitle, { color: palette.text }]}>
                    {quest.title}
                  </Text>
                </View>

                <Pressable
                  onPress={() => completeSideQuest(quest.id)}
                  style={[styles.completeBtn, { backgroundColor: palette.success }]}>
                  <Check size={15} color="#FFFFFF" />
                  <Text style={styles.completeBtnText}>Done</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Wheel Quest Pool */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Sparkles size={16} color={palette.primary} />
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              Wheel Quests ({state.sideQuestTemplates.length})
            </Text>
          </View>

          <View style={styles.poolGrid}>
            {state.sideQuestTemplates.map((tmpl) => (
              <View
                key={tmpl.id}
                style={[
                  styles.poolChip,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}>
                <View style={[styles.poolDot, { backgroundColor: tmpl.color }]} />
                <Text
                  style={[styles.poolTitle, { color: palette.text }]}
                  numberOfLines={1}>
                  {tmpl.title}
                </Text>
                {tmpl.isCustom ? (
                  <Pressable
                    onPress={() => deleteCustomSideQuestTemplate(tmpl.id)}
                    hitSlop={8}>
                    <Trash2 size={13} color={palette.danger} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>
        </View>

        {/* History */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <History size={16} color={palette.textSecondary} />
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              Quest History ({pastQuests.length})
            </Text>
          </View>

          {pastQuests.length === 0 ? (
            <Text style={[styles.emptyText, { color: palette.textMuted }]}>
              Completed and skipped side quests will appear here.
            </Text>
          ) : (
            pastQuests.slice(0, 15).map((item) => (
              <View
                key={item.id}
                style={[
                  styles.historyRow,
                  { backgroundColor: palette.surface, borderColor: palette.borderSubtle },
                ]}>
                <CheckCircle2
                  size={16}
                  color={item.completed ? palette.success : palette.textMuted}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.historyTitle,
                      {
                        color: item.completed ? palette.text : palette.textMuted,
                      },
                    ]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.historySub, { color: palette.textMuted }]}>
                    {item.status === 'completed'
                      ? `Completed ${formatFriendlyDate(item.completedAt)} • +${item.xpReward} XP`
                      : `Skipped ${formatFriendlyDate(item.createdAt)}`}
                  </Text>
                </View>
                <Pressable
                  onPress={() => deleteSideQuestHistoryItem(item.id)}
                  hitSlop={8}>
                  <X size={15} color={palette.textMuted} />
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Wheel Result Popup */}
      <Modal
        visible={resultModalOpen && Boolean(selectedTemplate)}
        transparent
        animationType="fade"
        onRequestClose={() => setResultModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.popupCard,
              { backgroundColor: palette.surface, borderColor: palette.primary },
            ]}>
            <View
              style={[
                styles.popupBadge,
                {
                  backgroundColor:
                    (selectedTemplate?.color ?? palette.primary) + '26',
                },
              ]}>
              <Sparkles
                size={15}
                color={selectedTemplate?.color ?? palette.primary}
              />
              <Text
                style={[
                  styles.popupBadgeText,
                  { color: selectedTemplate?.color ?? palette.primary },
                ]}>
                {selectedTemplate?.category.toUpperCase()} SIDE QUEST
              </Text>
            </View>

            <Text style={[styles.popupTitle, { color: palette.text }]}>
              {selectedTemplate?.title}
            </Text>
            <Text style={[styles.popupReward, { color: palette.gold }]}>
              Reward: +{selectedTemplate?.xpReward ?? 25} XP & +1 Milestone Progress
            </Text>

            <View style={styles.popupActions}>
              <Pressable
                onPress={handleSkip}
                style={[
                  styles.popupBtn,
                  {
                    backgroundColor: palette.surfaceElevated,
                    borderColor: palette.border,
                    borderWidth: 1,
                  },
                ]}>
                <SkipForward size={16} color={palette.textSecondary} />
                <Text style={[styles.popupSkipText, { color: palette.textSecondary }]}>
                  Skip
                </Text>
              </Pressable>

              <Pressable
                onPress={handleAccept}
                style={[styles.popupBtn, { backgroundColor: palette.primary }]}>
                <Check size={16} color="#FFFFFF" />
                <Text style={styles.popupAcceptText}>Accept Quest</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Side Quest Modal */}
      <Modal
        visible={customModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCustomModalOpen(false)}>
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => setCustomModalOpen(false)}
          />
          <View
            style={[
              styles.sheetCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: palette.text }]}>
                Add Custom Side Quest
              </Text>
              <Pressable onPress={() => setCustomModalOpen(false)}>
                <X size={20} color={palette.textSecondary} />
              </Pressable>
            </View>

            <Text style={[styles.label, { color: palette.textSecondary }]}>
              Quest Title
            </Text>
            <TextInput
              value={customTitle}
              onChangeText={setCustomTitle}
              placeholder="e.g., Meditate for 5 minutes"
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
              Category
            </Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map((cat) => {
                const active = customCategory === cat;
                const color = CATEGORY_COLORS[cat];
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCustomCategory(cat)}
                    style={[
                      styles.catOption,
                      {
                        backgroundColor: active
                          ? color + '28'
                          : palette.surfaceElevated,
                        borderColor: active ? color : palette.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.catOptionText,
                        { color: active ? color : palette.textSecondary },
                      ]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={handleAddCustomQuest}
              style={[styles.saveBtn, { backgroundColor: palette.primary }]}>
              <Text style={styles.saveBtnText}>Add to Spinning Wheel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  wheelCard: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  wheelHint: {
    fontSize: 12,
    textAlign: 'center',
  },
  section: {
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  emptyBox: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 19,
  },
  activeQuestRow: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  questMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  catText: {
    fontSize: 11,
    fontWeight: '700',
  },
  xpText: {
    fontSize: 11,
    fontWeight: '800',
  },
  questTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: Radii.md,
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  poolGrid: {
    gap: 8,
  },
  poolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  poolDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  poolTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  historySub: {
    fontSize: 11,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 7, 12, 0.8)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  popupCard: {
    borderRadius: Radii.xl,
    borderWidth: 1.5,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  popupBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  popupBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  popupTitle: {
    fontSize: 21,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 28,
  },
  popupReward: {
    fontSize: 13,
    fontWeight: '700',
  },
  popupActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
    marginTop: Spacing.xs,
  },
  popupBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: Radii.md,
  },
  popupSkipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  popupAcceptText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheetCard: {
    borderTopLeftRadius: Radii.xl,
    borderTopRightRadius: Radii.xl,
    borderTopWidth: 1,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontSize: 15,
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catOption: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  catOptionText: {
    fontSize: 12,
    fontWeight: '700',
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
