export type FoodType = 'worm' | 'grain' | 'fish' | 'rodent' | 'fruit' | 'crustacean';

export const FOODS: Record<FoodType, { label: string; emoji: string }> = {
  worm: { label: '벌레', emoji: '🐛' },
  grain: { label: '곡식', emoji: '🌾' },
  fish: { label: '생선', emoji: '🐟' },
  rodent: { label: '쥐', emoji: '🐭' },
  fruit: { label: '열매', emoji: '🍒' },
  crustacean: { label: '갑각류', emoji: '🦀' },
};

export const ALL_FOODS: FoodType[] = ['worm', 'grain', 'fish', 'rodent', 'fruit', 'crustacean'];
