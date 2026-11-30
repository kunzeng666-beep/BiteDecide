import type { FoodCategory, FoodItem } from '../types/food';
import { BBQ_ITEMS } from './catalog/bbq';
import { FASTFOOD_ITEMS } from './catalog/fastfood';
import { HOTPOT_ITEMS } from './catalog/hotpot';
import { LIGHT_ITEMS } from './catalog/light';
import { NOODLE_ITEMS } from './catalog/noodle';
import { PORRIDGE_ITEMS } from './catalog/porridge';
import { RICE_ITEMS } from './catalog/rice';
import { SNACK_ITEMS } from './catalog/snack';

// 8 大类扭蛋颜色映射 (仅靠颜色区分大类，对应 FR-02)
export const GACHA_COLORS: Record<FoodCategory, string> = {
  hotpot: '#ef4444', // 锅物烫菜 -> 红色
  noodle: '#f97316', // 粉面汤水 -> 橙色
  rice: '#eab308', // 中式饭食 -> 黄色
  fastfood: '#84cc16', // 西快炸物 -> 绿色
  snack: '#06b6d4', // 街头小吃 -> 青色
  bbq: '#8b5cf6', // 烧烤江湖 -> 紫色
  porridge: '#14b8a6', // 温和粥点 -> 碧色
  light: '#ec4899', // 轻食甜品 -> 粉色
};

// 内置精选国民美食库（按 8 大类分模块维护，便于地图精准检索）
export const FOOD_ITEMS: FoodItem[] = [
  ...HOTPOT_ITEMS,
  ...NOODLE_ITEMS,
  ...RICE_ITEMS,
  ...FASTFOOD_ITEMS,
  ...SNACK_ITEMS,
  ...BBQ_ITEMS,
  ...PORRIDGE_ITEMS,
  ...LIGHT_ITEMS,
];
