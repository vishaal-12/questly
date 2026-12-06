import { SideQuestTemplate } from '@/types';

export interface WheelPickResult {
  template: SideQuestTemplate;
  index: number;
  updatedRecentIds: string[];
  jitterRatio: number;
}

/**
 * Selects a random side quest template while preventing immediate or frequent
 * repeats whenever other options exist.
 */
export function pickNextWheelTemplate(
  templates: SideQuestTemplate[],
  recentTemplateIds: string[],
): WheelPickResult | null {
  if (templates.length === 0) return null;

  if (templates.length === 1) {
    return {
      template: templates[0],
      index: 0,
      updatedRecentIds: [templates[0].id],
      jitterRatio: 0,
    };
  }

  const exclusionWindow =
    templates.length === 2 ? 1 : Math.min(Math.floor(templates.length / 2), 3);
  const blockedIds = new Set(recentTemplateIds.slice(-exclusionWindow));

  let candidates = templates
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !blockedIds.has(item.id));

  if (candidates.length === 0) {
    const lastId = recentTemplateIds[recentTemplateIds.length - 1];
    candidates = templates
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.id !== lastId);
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  const updatedRecentIds = [...recentTemplateIds, chosen.item.id].slice(-6);

  return {
    template: chosen.item,
    index: chosen.index,
    updatedRecentIds,
    jitterRatio: Math.random() - 0.5,
  };
}
