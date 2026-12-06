import { router } from 'expo-router';
import {
  ArrowLeft,
  Bell,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  User,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Radii, Spacing } from '@/constants/theme';
import { useQuestlyContext } from '@/context/QuestlyContext';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function SettingsScreen() {
  const palette = useThemeColors();
  const { state, updateSettings, resetAllData } = useQuestlyContext();
  const [nameInput, setNameInput] = useState(state.settings.playerName);

  const handleSaveName = () => {
    const clean = nameInput.trim();
    if (clean) {
      updateSettings({ playerName: clean });
    }
  };

  const confirmReset = (mode: 'starter' | 'empty') => {
    const title = mode === 'starter' ? 'Restore Starter Quests' : 'Erase All Data';
    const message =
      mode === 'starter'
        ? 'This resets your goals, tasks, and memories back to the starter quests.'
        : 'This permanently deletes all goals, tasks, side quests, and saved photo collages.';

    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        style: 'destructive',
        onPress: async () => {
          await resetAllData(mode);
          setNameInput('Adventurer');
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.background }]}
      edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <ArrowLeft size={19} color={palette.text} />
        </Pressable>
        <Text style={[styles.title, { color: palette.text }]}>Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}>
        {/* Player Profile */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <View style={styles.cardHeader}>
            <User size={16} color={palette.primary} />
            <Text style={[styles.cardTitle, { color: palette.text }]}>
              Adventurer Profile
            </Text>
          </View>
          <View style={styles.nameRow}>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              onBlur={handleSaveName}
              placeholder="Your name"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.nameInput,
                {
                  backgroundColor: palette.surfaceElevated,
                  borderColor: palette.border,
                  color: palette.text,
                },
              ]}
            />
            <Pressable
              onPress={handleSaveName}
              style={[styles.saveNameBtn, { backgroundColor: palette.primary }]}>
              <Text style={styles.saveNameText}>Save</Text>
            </Pressable>
          </View>
        </View>

        {/* Appearance & Preferences */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Preferences</Text>

          <View style={[styles.row, { borderBottomColor: palette.borderSubtle }]}>
            <View style={styles.rowLeft}>
              {palette.isDark ? (
                <Moon size={18} color={palette.primary} />
              ) : (
                <Sun size={18} color={palette.warning} />
              )}
              <View>
                <Text style={[styles.rowTitle, { color: palette.text }]}>Dark Mode</Text>
                <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
                  Deep charcoal RPG aesthetic
                </Text>
              </View>
            </View>
            <Switch
              value={state.settings.theme === 'dark'}
              onValueChange={(val) => updateSettings({ theme: val ? 'dark' : 'light' })}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomColor: palette.borderSubtle }]}>
            <View style={styles.rowLeft}>
              <Bell size={18} color={palette.warning} />
              <View>
                <Text style={[styles.rowTitle, { color: palette.text }]}>
                  Task Reminders
                </Text>
                <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
                  Show reminder badges on tasks
                </Text>
              </View>
            </View>
            <Switch
              value={state.settings.notificationsEnabled}
              onValueChange={(val) => updateSettings({ notificationsEnabled: val })}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomColor: palette.borderSubtle }]}>
            <View style={styles.rowLeft}>
              <Sparkles size={18} color={palette.secondary} />
              <View>
                <Text style={[styles.rowTitle, { color: palette.text }]}>
                  Haptic Feedback
                </Text>
                <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
                  Tactile pulse on quest completion
                </Text>
              </View>
            </View>
            <Switch
              value={state.settings.hapticsEnabled}
              onValueChange={(val) => updateSettings({ hapticsEnabled: val })}
              trackColor={{ false: palette.border, true: palette.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View>
              <Text style={[styles.rowTitle, { color: palette.text }]}>
                Daily Quest Target
              </Text>
              <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
                Tasks per day goal
              </Text>
            </View>
            <View style={styles.stepper}>
              <Pressable
                onPress={() =>
                  updateSettings({
                    dailyTarget: Math.max(1, state.settings.dailyTarget - 1),
                  })
                }
                style={[
                  styles.stepBtn,
                  { backgroundColor: palette.surfaceElevated, borderColor: palette.border },
                ]}>
                <Minus size={15} color={palette.text} />
              </Pressable>
              <Text style={[styles.stepValue, { color: palette.text }]}>
                {state.settings.dailyTarget}
              </Text>
              <Pressable
                onPress={() =>
                  updateSettings({
                    dailyTarget: Math.min(20, state.settings.dailyTarget + 1),
                  })
                }
                style={[
                  styles.stepBtn,
                  { backgroundColor: palette.surfaceElevated, borderColor: palette.border },
                ]}>
                <Plus size={15} color={palette.text} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Local Storage & Data */}
        <View
          style={[
            styles.card,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>
            Offline Storage
          </Text>
          <Text style={[styles.infoText, { color: palette.textSecondary }]}>
            All quests, tasks, stats, and milestone photos are saved locally on your
            device for reliable offline use.
          </Text>

          <Pressable
            onPress={() => confirmReset('starter')}
            style={[
              styles.dangerRow,
              { backgroundColor: palette.surfaceElevated, borderColor: palette.border },
            ]}>
            <RotateCcw size={16} color={palette.warning} />
            <Text style={[styles.dangerRowText, { color: palette.text }]}>
              Restore Starter Quests
            </Text>
          </Pressable>

          <Pressable
            onPress={() => confirmReset('empty')}
            style={[
              styles.dangerRow,
              { backgroundColor: palette.dangerSoft, borderColor: palette.danger + '55' },
            ]}>
            <Trash2 size={16} color={palette.danger} />
            <Text style={[styles.dangerRowText, { color: palette.danger }]}>
              Erase All Data & Start Fresh
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.footerVersion, { color: palette.textMuted }]}>
          Questly v1.0.0 • Offline RPG Productivity
        </Text>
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
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
  },
  card: {
    borderRadius: Radii.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  nameRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 15,
  },
  saveNameBtn: {
    paddingHorizontal: 16,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveNameText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: Spacing.md,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
    marginTop: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontSize: 16,
    fontWeight: '800',
    minWidth: 24,
    textAlign: 'center',
  },
  infoText: {
    fontSize: 13,
    lineHeight: 19,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  dangerRowText: {
    fontSize: 14,
    fontWeight: '700',
  },
  footerVersion: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: Spacing.sm,
  },
});
