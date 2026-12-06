import { SideQuestCategory, SideQuestTemplate } from '@/types';

export const WHEEL_SLICE_COLORS = [
  '#8B5CF6', // Violet
  '#3B82F6', // Electric Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#6366F1', // Indigo
  '#F97316', // Orange
  '#14B8A6', // Teal
  '#A855F7', // Purple
] as const;

export const CATEGORY_COLORS: Record<SideQuestCategory, string> = {
  Focus: '#8B5CF6',
  Wellness: '#10B981',
  Learning: '#3B82F6',
  Mindfulness: '#EC4899',
  Organization: '#F59E0B',
  Fitness: '#06B6D4',
  Custom: '#A855F7',
};

const SEED_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const DEFAULT_SIDE_QUEST_TEMPLATES: SideQuestTemplate[] = [
  {
    id: 'sq_walk_10',
    title: 'Walk for 10 minutes',
    category: 'Fitness',
    isCustom: false,
    xpReward: 25,
    color: WHEEL_SLICE_COLORS[0],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_read_5',
    title: 'Read 5 pages',
    category: 'Learning',
    isCustom: false,
    xpReward: 25,
    color: WHEEL_SLICE_COLORS[1],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_coding_1',
    title: 'Solve one coding problem',
    category: 'Focus',
    isCustom: false,
    xpReward: 35,
    color: WHEEL_SLICE_COLORS[2],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_water',
    title: 'Drink a glass of water',
    category: 'Wellness',
    isCustom: false,
    xpReward: 15,
    color: WHEEL_SLICE_COLORS[3],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_desk',
    title: 'Organize your desk',
    category: 'Organization',
    isCustom: false,
    xpReward: 25,
    color: WHEEL_SLICE_COLORS[4],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_concept',
    title: 'Learn one new concept',
    category: 'Learning',
    isCustom: false,
    xpReward: 30,
    color: WHEEL_SLICE_COLORS[5],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_break_15',
    title: 'Take a 15-minute break',
    category: 'Mindfulness',
    isCustom: false,
    xpReward: 20,
    color: WHEEL_SLICE_COLORS[6],
    createdAt: SEED_TIMESTAMP,
  },
  {
    id: 'sq_reflect_3',
    title: 'Write down three things you learned today',
    category: 'Mindfulness',
    isCustom: false,
    xpReward: 30,
    color: WHEEL_SLICE_COLORS[7],
    createdAt: SEED_TIMESTAMP,
  },
];

export const MILESTONE_TARGET = 10;
export const XP_PER_MAIN_TASK = 40;
export const XP_PER_SIDE_TASK = 25;
export const XP_PER_DAILY_TASK = 20;
export const XP_PER_MILESTONE = 150;
