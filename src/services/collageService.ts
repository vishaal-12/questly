import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { Milestone, MilestonePhoto } from '@/types';

import { createId } from './taskService';

const MEMORIES_DIR_NAME = 'questly_memories';
const COLLAGES_DIR_NAME = 'questly_collages';

export interface PickedImageItem {
  uri: string;
  fileName?: string | null;
}

function getFileExtension(uri: string, fileName?: string | null): string {
  const source = fileName || uri;
  const clean = source.split('?')[0];
  const match = clean.match(/\.([a-zA-Z0-9]+)$/);
  const ext = match ? match[1].toLowerCase() : 'jpg';
  if (['jpg', 'jpeg', 'png', 'webp', 'heic'].includes(ext)) {
    return ext;
  }
  return 'jpg';
}

export async function pickMilestonePhotos(): Promise<PickedImageItem[]> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      throw new Error('Photo library permission is required to select milestone memories.');
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: 10,
    quality: 0.9,
  });

  if (result.canceled || !result.assets) {
    return [];
  }

  return result.assets.map((asset) => ({
    uri: asset.uri,
    fileName: asset.fileName,
  }));
}

export async function persistMilestonePhotos(
  milestoneNumber: number,
  picked: PickedImageItem[],
): Promise<MilestonePhoto[]> {
  const now = new Date().toISOString();

  if (Platform.OS === 'web') {
    return picked.map((item) => ({
      id: createId('photo'),
      relativePath: item.uri,
      fallbackUri: item.uri,
      addedAt: now,
    }));
  }

  const milestoneFolderName = `milestone_${milestoneNumber}`;
  const targetDir = new Directory(Paths.document, MEMORIES_DIR_NAME, milestoneFolderName);
  targetDir.create({ intermediates: true, idempotent: true });

  const persisted: MilestonePhoto[] = [];

  for (let i = 0; i < picked.length; i += 1) {
    const asset = picked[i];
    const ext = getFileExtension(asset.uri, asset.fileName);
    const filename = `photo_${Date.now()}_${i}.${ext}`;
    const relativePath = `${MEMORIES_DIR_NAME}/${milestoneFolderName}/${filename}`;
    const destFile = new File(targetDir, filename);

    try {
      const sourceFile = new File(asset.uri);
      await sourceFile.copy(destFile, { overwrite: true });
      persisted.push({
        id: createId('photo'),
        relativePath,
        fallbackUri: asset.uri,
        addedAt: now,
      });
    } catch (error) {
      console.warn('Questly: Failed to copy image to persistent storage, keeping fallback URI.', error);
      persisted.push({
        id: createId('photo'),
        relativePath: asset.uri,
        fallbackUri: asset.uri,
        addedAt: now,
      });
    }
  }

  return persisted;
}

export async function persistCollageImage(
  milestoneNumber: number,
  tempUri: string,
): Promise<{ relativePath: string; resolvedUri: string }> {
  if (Platform.OS === 'web') {
    return { relativePath: tempUri, resolvedUri: tempUri };
  }

  const collagesDir = new Directory(Paths.document, COLLAGES_DIR_NAME);
  collagesDir.create({ intermediates: true, idempotent: true });

  const filename = `collage_m${milestoneNumber}_${Date.now()}.png`;
  const relativePath = `${COLLAGES_DIR_NAME}/${filename}`;
  const destFile = new File(collagesDir, filename);
  const sourceFile = new File(tempUri);

  await sourceFile.copy(destFile, { overwrite: true });

  return {
    relativePath,
    resolvedUri: destFile.uri,
  };
}

export function resolveMediaUri(
  relativePath: string | null | undefined,
  fallbackUri?: string | null,
): string {
  if (!relativePath) {
    return fallbackUri ?? '';
  }
  if (
    Platform.OS === 'web' ||
    relativePath.startsWith('http://') ||
    relativePath.startsWith('https://') ||
    relativePath.startsWith('data:') ||
    relativePath.startsWith('blob:') ||
    relativePath.startsWith('file://') ||
    relativePath.startsWith('content://')
  ) {
    return relativePath;
  }

  try {
    const file = new File(Paths.document, relativePath);
    if (file.exists) {
      return file.uri;
    }
    return fallbackUri ?? file.uri;
  } catch {
    return fallbackUri ?? relativePath;
  }
}

export async function saveCollageToGallery(resolvedUri: string): Promise<void> {
  if (Platform.OS === 'web') {
    throw new Error('Saving directly to gallery is available on iOS and Android devices.');
  }
  const permission = await MediaLibrary.requestPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Media library permission is required to save the collage to your photos.');
  }
  await MediaLibrary.Asset.create(resolvedUri);
}

export async function shareCollageFile(resolvedUri: string): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(resolvedUri, {
    mimeType: 'image/png',
    dialogTitle: 'Share Your Questly 10-Task Memory Collage',
  });
}

export async function clearPersistedMediaFiles(milestones: Milestone[]): Promise<void> {
  if (Platform.OS === 'web' || milestones.length === 0) return;
  try {
    const memDir = new Directory(Paths.document, MEMORIES_DIR_NAME);
    if (memDir.exists) {
      memDir.delete();
    }
    const colDir = new Directory(Paths.document, COLLAGES_DIR_NAME);
    if (colDir.exists) {
      colDir.delete();
    }
  } catch (error) {
    console.warn('Questly: Failed to clean persisted media directories.', error);
  }
}
