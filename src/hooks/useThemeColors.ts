import { DarkPalette, LightPalette, QuestlyPalette } from '@/constants/theme';
import { useQuestlyContext } from '@/context/QuestlyContext';

export function useThemeColors(): QuestlyPalette {
  const { state } = useQuestlyContext();
  return state.settings.theme === 'light' ? LightPalette : DarkPalette;
}
