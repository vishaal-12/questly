import { LinearGradient } from 'expo-linear-gradient';
import { Award, Camera, CheckCircle2, ImagePlus, Sparkles, Trash2, X } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import ViewShot, { ViewShotRef } from 'react-native-view-shot';

import { Radii, Spacing } from '@/constants/theme';
import { useMilestones } from '@/hooks/useMilestones';
import { useThemeColors } from '@/hooks/useThemeColors';
import {
  persistCollageImage,
  persistMilestonePhotos,
  pickMilestonePhotos,
  resolveMediaUri,
} from '@/services/collageService';
import { MilestonePhoto } from '@/types';

import { ConfettiOverlay } from './ConfettiOverlay';
import { MemoryCollage } from './MemoryCollage';

export function MilestoneModal() {
  const palette = useThemeColors();
  const {
    pendingMilestone,
    isMilestoneModalOpen,
    closeMilestoneModal,
    completePendingMilestoneCollage,
  } = useMilestones();

  const [selectedPhotos, setSelectedPhotos] = useState<MilestonePhoto[]>([]);
  const [collageTitle, setCollageTitle] = useState('My 10 Quest Memories');
  const [isPicking, setIsPicking] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const viewShotRef = useRef<ViewShotRef>(null);

  if (!pendingMilestone) {
    return null;
  }

  const handlePickPhotos = async () => {
    try {
      setIsPicking(true);
      const picked = await pickMilestonePhotos();
      if (picked.length === 0) return;

      const persisted = await persistMilestonePhotos(
        pendingMilestone.milestoneNumber,
        picked,
      );
      setSelectedPhotos((prev) => [...prev, ...persisted].slice(0, 10));
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Unable to select photos from gallery.';
      Alert.alert('Photo Selection', msg);
    } finally {
      setIsPicking(false);
    }
  };

  const handleRemovePhoto = (photoId: string) => {
    setSelectedPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const handleGenerateCollage = async () => {
    if (selectedPhotos.length === 0) {
      Alert.alert(
        'Add Photos First',
        'Select at least 1 photo memory from your gallery to craft your milestone collage.',
      );
      return;
    }

    try {
      setIsGenerating(true);

      let collageRelativePath: string | null = null;
      let collageFallbackUri: string | null = null;

      if (Platform.OS !== 'web' && viewShotRef.current?.capture) {
        try {
          const tempUri = await viewShotRef.current.capture();
          const persisted = await persistCollageImage(
            pendingMilestone.milestoneNumber,
            tempUri,
          );
          collageRelativePath = persisted.relativePath;
          collageFallbackUri = persisted.resolvedUri;
        } catch (captureError) {
          console.warn(
            'Questly: ViewShot capture failed, storing live scrapbook layout.',
            captureError,
          );
        }
      }

      const created = completePendingMilestoneCollage({
        photos: selectedPhotos,
        collageUri: collageRelativePath,
        collageFallbackUri,
        title: collageTitle,
      });

      if (created) {
        setSelectedPhotos([]);
        setCollageTitle('My 10 Quest Memories');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Modal
      visible={isMilestoneModalOpen}
      transparent
      animationType="fade"
      onRequestClose={closeMilestoneModal}>
      <View style={styles.backdrop}>
        <ConfettiOverlay active={isMilestoneModalOpen} />

        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.gold + '55' },
          ]}>
          <View style={styles.topBar}>
            <View style={[styles.badgePill, { backgroundColor: palette.goldSoft }]}>
              <Award size={14} color={palette.gold} />
              <Text style={[styles.badgePillText, { color: palette.gold }]}>
                MILESTONE #{pendingMilestone.milestoneNumber}
              </Text>
            </View>
            <Pressable onPress={closeMilestoneModal} hitSlop={10}>
              <X size={20} color={palette.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}>
            <Text style={[styles.headline, { color: palette.text }]}>
              10 Quests Conquered!
            </Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              Upload photos from your recent wins to craft a scrapbook memory collage and
              unlock +150 XP.
            </Text>

            <Text style={[styles.label, { color: palette.textSecondary }]}>
              Collage Title
            </Text>
            <TextInput
              value={collageTitle}
              onChangeText={setCollageTitle}
              placeholder="My 10 Quest Memories"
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

            <Pressable
              onPress={handlePickPhotos}
              disabled={isPicking}
              style={[
                styles.pickBtn,
                {
                  backgroundColor: palette.primarySoft,
                  borderColor: palette.primary,
                },
              ]}>
              {isPicking ? (
                <ActivityIndicator size="small" color={palette.primary} />
              ) : (
                <ImagePlus size={18} color={palette.primary} />
              )}
              <Text style={[styles.pickBtnText, { color: palette.primary }]}>
                {selectedPhotos.length > 0
                  ? `Add More Photos (${selectedPhotos.length}/10)`
                  : 'Select Photos from Gallery'}
              </Text>
            </Pressable>

            {selectedPhotos.length > 0 ? (
              <>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.thumbRow}>
                  {selectedPhotos.map((photo) => {
                    const uri = resolveMediaUri(photo.relativePath, photo.fallbackUri);
                    return (
                      <View key={photo.id} style={styles.thumbWrap}>
                        <Image source={{ uri }} style={styles.thumbImg} />
                        <Pressable
                          onPress={() => handleRemovePhoto(photo.id)}
                          style={styles.removeThumbBtn}>
                          <Trash2 size={12} color="#FFFFFF" />
                        </Pressable>
                      </View>
                    );
                  })}
                </ScrollView>

                <Text style={[styles.label, { color: palette.textSecondary }]}>
                  Live Collage Preview
                </Text>
                <ViewShot
                  ref={viewShotRef}
                  options={{ format: 'png', quality: 0.95 }}
                  style={styles.shotWrap}>
                  <MemoryCollage
                    title={collageTitle}
                    milestoneNumber={pendingMilestone.milestoneNumber}
                    taskCount={pendingMilestone.taskCount}
                    startedAt={pendingMilestone.startedAt}
                    completedAt={pendingMilestone.reachedAt}
                    photos={selectedPhotos}
                    compact
                  />
                </ViewShot>
              </>
            ) : (
              <View
                style={[
                  styles.emptyPhotoHint,
                  {
                    backgroundColor: palette.surfaceElevated,
                    borderColor: palette.border,
                  },
                ]}>
                <Camera size={26} color={palette.textMuted} />
                <Text style={[styles.emptyHintText, { color: palette.textMuted }]}>
                  Pick 1 to 10 photos. Your milestone counter stays at 10/10 until your
                  collage is created.
                </Text>
              </View>
            )}

            <Pressable
              onPress={handleGenerateCollage}
              disabled={isGenerating || selectedPhotos.length === 0}
              style={{ opacity: selectedPhotos.length === 0 ? 0.5 : 1 }}>
              <LinearGradient
                colors={palette.gradientPrimary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.generateBtn}>
                {isGenerating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <CheckCircle2 size={18} color="#FFFFFF" />
                )}
                <Text style={styles.generateBtnText}>
                  {isGenerating ? 'Crafting Collage…' : 'Create Memory Collage'}
                </Text>
                <Sparkles size={15} color="#FBBF24" />
              </LinearGradient>
            </Pressable>

            <Pressable onPress={closeMilestoneModal} style={styles.skipBtn}>
              <Text style={[styles.skipBtnText, { color: palette.textSecondary }]}>
                Upload Photos Later
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 7, 12, 0.85)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  card: {
    borderRadius: Radii.xl,
    borderWidth: 1.5,
    padding: Spacing.lg,
    maxHeight: '90%',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  badgePillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  scrollContent: {
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  headline: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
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
    paddingVertical: 10,
    fontSize: 14,
  },
  pickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: 4,
  },
  pickBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  thumbRow: {
    gap: 8,
    paddingVertical: 4,
  },
  thumbWrap: {
    position: 'relative',
  },
  thumbImg: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  removeThumbBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shotWrap: {
    borderRadius: Radii.xl,
    overflow: 'hidden',
  },
  emptyPhotoHint: {
    borderWidth: 1,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: 4,
  },
  emptyHintText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  generateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Radii.md,
    marginTop: 4,
  },
  generateBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  skipBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  skipBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
