import { Award, Download, Images, Share2, Sparkles, X } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot, { ViewShotRef } from 'react-native-view-shot';

import { MemoryCollage } from '@/components/MemoryCollage';
import { MilestoneCard } from '@/components/MilestoneCard';
import { Radii, Spacing } from '@/constants/theme';
import { useMilestones } from '@/hooks/useMilestones';
import { useThemeColors } from '@/hooks/useThemeColors';
import {
  persistCollageImage,
  resolveMediaUri,
  saveCollageToGallery,
  shareCollageFile,
} from '@/services/collageService';
import { Milestone } from '@/types';

export default function MemoriesScreen() {
  const palette = useThemeColors();
  const {
    milestones,
    milestoneProgress,
    milestoneTarget,
    nextMilestoneNumber,
    pendingMilestone,
    openMilestoneModal,
    updateMilestoneCollageUri,
  } = useMilestones();

  const [activeMilestone, setActiveMilestone] = useState<Milestone | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const viewerShotRef = useRef<ViewShotRef>(null);

  const ensureCollageFileUri = async (milestone: Milestone): Promise<string> => {
    if (milestone.collageUri) {
      return resolveMediaUri(milestone.collageUri, milestone.collageFallbackUri);
    }
    if (viewerShotRef.current?.capture) {
      const tempUri = await viewerShotRef.current.capture();
      const persisted = await persistCollageImage(milestone.milestoneNumber, tempUri);
      updateMilestoneCollageUri(
        milestone.id,
        persisted.relativePath,
        persisted.resolvedUri,
      );
      return persisted.resolvedUri;
    }
    throw new Error('Collage image is not ready yet.');
  };

  const handleSaveToGallery = async () => {
    if (!activeMilestone) return;
    try {
      setIsExporting(true);
      const uri = await ensureCollageFileUri(activeMilestone);
      await saveCollageToGallery(uri);
      Alert.alert('Saved!', 'Your milestone memory collage has been saved to Photos.');
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to save collage to gallery.';
      Alert.alert('Save Collage', msg);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!activeMilestone) return;
    try {
      setIsExporting(true);
      const uri = await ensureCollageFileUri(activeMilestone);
      await shareCollageFile(uri);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to share collage right now.';
      Alert.alert('Share Collage', msg);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.title, { color: palette.text }]}>Quest Memories</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Every 10 completed quests unlocks a scrapbook collage
          </Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: palette.primarySoft }]}>
          <Award size={14} color={palette.primary} />
          <Text style={[styles.countText, { color: palette.primary }]}>
            {milestones.length}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        <MilestoneCard
          progress={milestoneProgress}
          target={milestoneTarget}
          nextMilestoneNumber={nextMilestoneNumber}
          pendingMilestone={pendingMilestone}
          onPressUploadPhotos={openMilestoneModal}
        />

        {milestones.length === 0 ? (
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}>
            <View style={[styles.emptyIcon, { backgroundColor: palette.primarySoft }]}>
              <Images size={26} color={palette.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: palette.text }]}>
              Your Scrapbook Awaits
            </Text>
            <Text style={[styles.emptyDesc, { color: palette.textSecondary }]}>
              Complete 10 tasks or side quests to trigger your first milestone
              celebration. Upload photos of your journey and Questly will preserve them
              into a timeless collage here.
            </Text>
          </View>
        ) : (
          <View style={styles.gallery}>
            {milestones.map((milestone) => (
              <Pressable
                key={milestone.id}
                onPress={() => setActiveMilestone(milestone)}
                style={({ pressed }) => [pressed && { opacity: 0.94 }]}>
                <MemoryCollage
                  title={milestone.title}
                  milestoneNumber={milestone.milestoneNumber}
                  taskCount={milestone.taskCount}
                  startedAt={milestone.createdAt}
                  completedAt={milestone.completedAt}
                  photos={milestone.photos}
                />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Full Collage Viewer & Export Modal */}
      <Modal
        visible={Boolean(activeMilestone)}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveMilestone(null)}>
        <View style={styles.viewerBackdrop}>
          <View style={styles.viewerHeader}>
            <View style={styles.viewerTitleRow}>
              <Sparkles size={16} color={palette.gold} />
              <Text style={styles.viewerTitle}>
                Milestone #{activeMilestone?.milestoneNumber} Collage
              </Text>
            </View>
            <Pressable
              onPress={() => setActiveMilestone(null)}
              style={styles.closeBtn}
              hitSlop={10}>
              <X size={20} color="#FFFFFF" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.viewerBody}>
            {activeMilestone ? (
              <ViewShot
                ref={viewerShotRef}
                options={{ format: 'png', quality: 1 }}
                style={{ borderRadius: Radii.xl, overflow: 'hidden' }}>
                <MemoryCollage
                  title={activeMilestone.title}
                  milestoneNumber={activeMilestone.milestoneNumber}
                  taskCount={activeMilestone.taskCount}
                  startedAt={activeMilestone.createdAt}
                  completedAt={activeMilestone.completedAt}
                  photos={activeMilestone.photos}
                />
              </ViewShot>
            ) : null}
          </ScrollView>

          <View style={styles.viewerActions}>
            {Platform.OS !== 'web' ? (
              <Pressable
                onPress={handleSaveToGallery}
                disabled={isExporting}
                style={[styles.exportBtn, { backgroundColor: palette.surfaceElevated }]}>
                {isExporting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Download size={17} color="#FFFFFF" />
                )}
                <Text style={styles.exportBtnText}>Save to Photos</Text>
              </Pressable>
            ) : null}

            <Pressable
              onPress={handleShare}
              disabled={isExporting}
              style={[styles.exportBtn, { backgroundColor: palette.primary }]}>
              {isExporting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Share2 size={17} color="#FFFFFF" />
              )}
              <Text style={styles.exportBtnText}>Share Collage</Text>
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
    gap: Spacing.md,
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
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  countText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  emptyCard: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  emptyDesc: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  gallery: {
    gap: Spacing.xl,
  },
  viewerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 7, 12, 0.94)',
    padding: Spacing.lg,
    paddingTop: 52,
    paddingBottom: 32,
    justifyContent: 'space-between',
  },
  viewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  viewerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewerTitle: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '800',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerBody: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  viewerActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  exportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radii.md,
  },
  exportBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
