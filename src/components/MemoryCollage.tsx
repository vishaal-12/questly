import { LinearGradient } from 'expo-linear-gradient';
import { Award, Calendar, Sparkles } from 'lucide-react-native';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing } from '@/constants/theme';
import { resolveMediaUri } from '@/services/collageService';
import { formatDateRange } from '@/services/taskService';
import { MilestonePhoto } from '@/types';

interface MemoryCollageProps {
  title: string;
  milestoneNumber: number;
  taskCount: number;
  startedAt: string;
  completedAt: string;
  photos: MilestonePhoto[];
  compact?: boolean;
}

const SCRAPBOOK_ROTATIONS = ['-1.8deg', '1.4deg', '-1.1deg', '1.9deg', '-1.4deg', '1.2deg'];
const TAPE_COLORS = [
  'rgba(139, 92, 246, 0.55)',
  'rgba(59, 130, 246, 0.55)',
  'rgba(251, 191, 36, 0.55)',
  'rgba(16, 185, 129, 0.55)',
];

function ScrapbookPhotoTile({
  photo,
  index,
  height,
  flex,
  compact,
}: {
  photo: MilestonePhoto;
  index: number;
  height: number;
  flex?: number;
  compact?: boolean;
}) {
  const uri = resolveMediaUri(photo.relativePath, photo.fallbackUri);
  const rotation = SCRAPBOOK_ROTATIONS[index % SCRAPBOOK_ROTATIONS.length];
  const tapeColor = TAPE_COLORS[index % TAPE_COLORS.length];

  return (
    <View
      style={[
        styles.polaroidFrame,
        {
          height,
          flex: flex ?? 1,
          transform: [{ rotate: compact ? '0deg' : rotation }],
        },
      ]}>
      {!compact ? (
        <View style={[styles.washiTape, { backgroundColor: tapeColor }]} />
      ) : null}
      <Image source={{ uri }} style={styles.photoImage} resizeMode="cover" />
    </View>
  );
}

export function MemoryCollage({
  title,
  milestoneNumber,
  taskCount,
  startedAt,
  completedAt,
  photos,
  compact = false,
}: MemoryCollageProps) {
  const dateRangeText = formatDateRange(startedAt, completedAt);
  const displayed = photos.slice(0, 10);
  const count = displayed.length;

  // Build balanced scrapbook rows so every photo renders cleanly
  const rows: MilestonePhoto[][] = [];
  if (count === 1) {
    rows.push(displayed);
  } else if (count === 2) {
    rows.push(displayed);
  } else if (count === 3) {
    rows.push(displayed.slice(0, 1));
    rows.push(displayed.slice(1, 3));
  } else if (count === 4) {
    rows.push(displayed.slice(0, 2));
    rows.push(displayed.slice(2, 4));
  } else if (count === 5) {
    rows.push(displayed.slice(0, 2));
    rows.push(displayed.slice(2, 5));
  } else if (count === 6) {
    rows.push(displayed.slice(0, 3));
    rows.push(displayed.slice(3, 6));
  } else {
    for (let i = 0; i < count; i += 3) {
      rows.push(displayed.slice(i, i + 3));
    }
  }

  const baseHeight = compact ? 92 : count <= 2 ? 170 : count <= 4 ? 132 : 104;

  return (
    <LinearGradient
      colors={['#1E1B2E', '#151828', '#11131F']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.canvas, compact && styles.canvasCompact]}>
      {/* Scrapbook header */}
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <View style={styles.kickerRow}>
            <Sparkles size={12} color="#FBBF24" />
            <Text style={styles.kickerText}>QUESTLY SCRAPBOOK</Text>
          </View>
          <Text style={[styles.titleText, compact && styles.titleCompact]} numberOfLines={2}>
            {title || 'My 10 Quest Memories'}
          </Text>
          <View style={styles.dateRow}>
            <Calendar size={11} color="#A8B1C7" />
            <Text style={styles.dateText}>{dateRangeText}</Text>
          </View>
        </View>

        {/* Achievement seal badge */}
        <LinearGradient
          colors={['#FBBF24', '#F59E0B']}
          style={[styles.sealBadge, compact && styles.sealCompact]}>
          <Award size={compact ? 14 : 18} color="#11131C" />
          <Text style={styles.sealNumber}>#{milestoneNumber}</Text>
          <Text style={styles.sealSub}>{taskCount} QUESTS</Text>
        </LinearGradient>
      </View>

      {/* Photo scrapbook grid */}
      <View style={styles.gridWrap}>
        {rows.map((row, rIdx) => (
          <View key={rIdx} style={styles.gridRow}>
            {row.map((photo, cIdx) => (
              <ScrapbookPhotoTile
                key={photo.id}
                photo={photo}
                index={rIdx * 3 + cIdx}
                height={baseHeight}
                compact={compact}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Footer ribbon */}
      <View style={styles.footerRow}>
        <Text style={styles.footerTag}>Milestone #{milestoneNumber} Complete</Text>
        <Text style={styles.footerCount}>
          {photos.length} {photos.length === 1 ? 'Memory' : 'Memories'}
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  canvas: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(139, 92, 246, 0.38)',
    gap: Spacing.md,
  },
  canvasCompact: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 3,
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  kickerText: {
    color: '#FBBF24',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  titleText: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  titleCompact: {
    fontSize: 16,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  dateText: {
    color: '#A8B1C7',
    fontSize: 11,
    fontWeight: '600',
  },
  sealBadge: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 66,
  },
  sealCompact: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    minWidth: 56,
  },
  sealNumber: {
    color: '#11131C',
    fontSize: 14,
    fontWeight: '900',
    marginTop: 1,
  },
  sealSub: {
    color: '#11131C',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  gridWrap: {
    gap: 10,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 10,
  },
  polaroidFrame: {
    backgroundColor: '#F8FAFC',
    padding: 4,
    paddingBottom: 9,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
    position: 'relative',
  },
  washiTape: {
    position: 'absolute',
    top: -5,
    alignSelf: 'center',
    width: 34,
    height: 11,
    borderRadius: 2,
    zIndex: 2,
  },
  photoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
    backgroundColor: '#252A3E',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  footerTag: {
    color: '#C4B5FD',
    fontSize: 11,
    fontWeight: '700',
  },
  footerCount: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
});
