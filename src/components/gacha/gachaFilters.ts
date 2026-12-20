import { GACHA_COLORS } from '../../data/foods';
import type { FoodCategory, FoodItem } from '../../types/food';

export type GachaDrawCount = 1 | 3 | 5;

export interface GachaCategoryOption {
  value: FoodCategory;
  label: string;
  color: string;
}

export const GACHA_CATEGORY_OPTIONS: readonly GachaCategoryOption[] = [
  { value: 'hotpot', label: '锅物烫菜', color: GACHA_COLORS.hotpot },
  { value: 'noodle', label: '粉面汤水', color: GACHA_COLORS.noodle },
  { value: 'rice', label: '中式饭食', color: GACHA_COLORS.rice },
  { value: 'fastfood', label: '西快炸物', color: GACHA_COLORS.fastfood },
  { value: 'snack', label: '街头小吃', color: GACHA_COLORS.snack },
  { value: 'bbq', label: '烧烤江湖', color: GACHA_COLORS.bbq },
  { value: 'porridge', label: '温和粥点', color: GACHA_COLORS.porridge },
  { value: 'light', label: '轻食甜品', color: GACHA_COLORS.light },
];

export const ALL_GACHA_CATEGORIES: FoodCategory[] = GACHA_CATEGORY_OPTIONS.map(
  (opt) => opt.value
);

export const GACHA_DRAW_OPTIONS: readonly {
  count: GachaDrawCount;
  label: string;
  ctaLabel: string;
}[] = [
  { count: 1, label: '单抽 ×1', ctaLabel: '拧一下！' },
  { count: 3, label: '三连 ×3', ctaLabel: '三连抽！' },
  { count: 5, label: '五连 ×5', ctaLabel: '五连抽！' },
];

/** 按选定品类过滤美食奖池 */
export function filterGachaByCategories(
  items: readonly FoodItem[],
  categories: readonly FoodCategory[]
): FoodItem[] {
  if (categories.length === 0) return [...items];
  return items.filter((item) => categories.includes(item.category));
}

function shuffleCopy<T>(list: readonly T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 从当前奖池中不重复抽取 count 道菜品：
 * - 优先从本轮未抽过的新鲜菜品中抽取；
 * - 若剩余新鲜菜品不足 count 道，则先取完新鲜菜再从已抽池无重复补齐并开启新一轮循环。
 */
export function drawUniqueFoods(
  pool: readonly FoodItem[],
  count: number,
  excludedNames: readonly string[]
): { picked: FoodItem[]; nextExcluded: string[] } {
  if (pool.length === 0) {
    return { picked: [], nextExcluded: [] };
  }

  const targetCount = Math.min(count, pool.length);
  const excludedSet = new Set(excludedNames);
  const freshPool = pool.filter((item) => !excludedSet.has(item.name));

  if (freshPool.length >= targetCount) {
    const picked = shuffleCopy(freshPool).slice(0, targetCount);
    return {
      picked,
      nextExcluded: [...excludedNames, ...picked.map((f) => f.name)],
    };
  }

  const firstPart = shuffleCopy(freshPool);
  const firstNames = new Set(firstPart.map((f) => f.name));
  const restPool = pool.filter((item) => !firstNames.has(item.name));
  const secondPart = shuffleCopy(restPool).slice(
    0,
    targetCount - firstPart.length
  );
  const picked = [...firstPart, ...secondPart];

  return {
    picked,
    nextExcluded: picked.map((f) => f.name),
  };
}
