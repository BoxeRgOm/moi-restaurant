import { BIRDS, type Bird } from '../birds';
import { ALL_FOODS, type FoodType } from './foods';

export const STAGE_TIME_MS = 10_000;

export type Cell = {
  food: FoodType;
  /** 이 스테이지의 새가 먹는 먹이인지 */
  target: boolean;
};

export type Stage = {
  stage: number;
  bird: Bird;
  rows: number;
  cols: number;
  cells: Cell[];
  targetCount: number;
};

// ── 난이도 곡선 ─────────────────────────────────────────
// 1~3: 먹이 1종 새만 / 4~6: 2종 새가 점점 자주 / 7~: 2종 이상 새만
const SINGLE_ONLY_UNTIL = 3;
const MULTI_ONLY_FROM = 7;

/** 타일판 크기 (고정) */
export const BOARD_COLS = 7;
export const BOARD_ROWS = 9;

/** 이어야 할 칸 수: 1스테이지 4칸에서 시작해 스테이지마다 1칸씩, 최대 20칸 */
const MAX_TARGETS = 20;
function targetCountFor(stage: number) {
  return Math.min(3 + stage, MAX_TARGETS);
}

function pickBird(stage: number, prevId?: string): Bird {
  const single = BIRDS.filter((b) => b.foods.length === 1);
  const multi = BIRDS.filter((b) => b.foods.length > 1);
  let pool: Bird[];
  if (stage <= SINGLE_ONLY_UNTIL) pool = single;
  else if (stage >= MULTI_ONLY_FROM) pool = multi;
  else {
    const multiChance = (stage - SINGLE_ONLY_UNTIL) / (MULTI_ONLY_FROM - SINGLE_ONLY_UNTIL);
    pool = Math.random() < multiChance ? multi : single;
  }
  const candidates = pool.length > 1 ? pool.filter((b) => b.id !== prevId) : pool;
  return pick(candidates);
}

// ── 생성 ────────────────────────────────────────────────

export function createStage(stage: number, prevBirdId?: string): Stage {
  const bird = pickBird(stage, prevBirdId);
  const rows = BOARD_ROWS;
  const cols = BOARD_COLS;
  const targetCount = targetCountFor(stage);

  // 정답 경로를 먼저 만들고, 그 칸에만 새의 먹이를 놓는다 → 항상 풀 수 있다.
  const path = randomPath(rows, cols, targetCount);
  const onPath = new Set(path);

  const targetFoods = shuffle([
    ...bird.foods, // 각 먹이가 최소 한 번은 나오게
    ...Array.from({ length: targetCount - bird.foods.length }, () => pick(bird.foods)),
  ]);
  const decoyFoods = ALL_FOODS.filter((f) => !bird.foods.includes(f));

  let t = 0;
  const cells: Cell[] = Array.from({ length: rows * cols }, (_, i) =>
    onPath.has(i)
      ? { food: targetFoods[t++], target: true }
      : { food: pick(decoyFoods), target: false },
  );

  return { stage, bird, rows, cols, cells, targetCount };
}

/** 격자 위 자기 자신과 겹치지 않는 무작위 경로 (상하좌우·대각선 이동) */
function randomPath(rows: number, cols: number, length: number): number[] {
  for (;;) {
    const path: number[] = [];
    const visited = new Set<number>();
    let budget = 20_000;

    const dfs = (i: number): boolean => {
      if (--budget < 0) return false;
      path.push(i);
      visited.add(i);
      if (path.length === length) return true;
      for (const n of shuffle(neighbors(i, rows, cols))) {
        if (!visited.has(n) && dfs(n)) return true;
      }
      path.pop();
      visited.delete(i);
      return false;
    };

    if (dfs(Math.floor(Math.random() * rows * cols))) return path;
  }
}

/** 주변 8칸 (대각선 포함) */
export function neighbors(i: number, rows: number, cols: number): number[] {
  const r = Math.floor(i / cols);
  const c = i % cols;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr;
      const nc = c + dc;
      if ((dr || dc) && nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc);
    }
  }
  return out;
}

/** 두 칸이 상하좌우 또는 대각선으로 붙어 있는지 */
export function isAdjacent(a: number, b: number, cols: number) {
  const dr = Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
  const dc = Math.abs((a % cols) - (b % cols));
  return a !== b && dr <= 1 && dc <= 1;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
