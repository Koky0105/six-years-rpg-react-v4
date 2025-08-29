import { MAP_W, MAP_H, YEAR_OBSTACLES, STORAGE_KEY } from "../constant";

export const makeBaseMap = () => {
  const g = Array.from({ length: MAP_H }, () => Array(MAP_W).fill(0));
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      if (x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1) g[y][x] = 1;
    }
  }
  return g;
};

export const buildMapForYear = (year: number) => {
  const g = makeBaseMap();
  const spec = YEAR_OBSTACLES[year];
  if (spec) {
    spec.walls.forEach(([x, y]) => (g[y][x] = 1));
    spec.water.forEach(([x, y]) => (g[y][x] = 2));
  }
  return g;
};

export const loadProgress = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw).unlocked ?? [] : [];
  } catch {
    return [];
  }
};
export const saveProgress = (ids: string[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlocked: ids }));
  } catch {}
};
