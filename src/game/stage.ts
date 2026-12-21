import { BIRDS, type Bird } from '../birds';
import { ALL_FOODS, type FoodType } from './foods';
import { neighbors } from './hex';

export const STAGE_TIME_MS = 30_000;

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
export const BOARD_COLS = 6;
export const BOARD_ROWS = 8;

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

// ── 튜토리얼 ────────────────────────────────────────────

/** 튜토리얼 손님 */
export const TUTORIAL_BIRD_ID = 'oriole';

/**
 * 튜토리얼 판: 가운데 하트 모양 17칸에 꾀꼬리 먹이를 놓는다.
 * [행, 열]. 하트 둘레를 한 바퀴 도는 순서라 어느 칸에서 시작해도 한 번에 이을 수 있다.
 */
const HEART: [number, number][] = [
  [7, 2], // 아래 끝
  [6, 2], [5, 1], [4, 1], [3, 0], [2, 0], // 왼쪽 옆
  [1, 0], [1, 1], // 왼쪽 볼록
  [2, 2], [2, 3], // 가운데 오목
  [1, 3], [1, 4], // 오른쪽 볼록
  [2, 5], [3, 4], [4, 4], [5, 3], [6, 3], // 오른쪽 옆
];

export function createTutorialStage(): Stage {
  const bird = BIRDS.find((b) => b.id === TUTORIAL_BIRD_ID) ?? BIRDS[0];
  const rows = BOARD_ROWS;
  const cols = BOARD_COLS;
  const heart = new Set(HEART.map(([r, c]) => r * cols + c));
  const targetFoods = shuffle(HEART.map((_, i) => bird.foods[i % bird.foods.length]));
  const decoyFoods = ALL_FOODS.filter((f) => !bird.foods.includes(f));
  let t = 0;
  const cells: Cell[] = Array.from({ length: rows * cols }, (_, i) =>
    heart.has(i) ? { food: targetFoods[t++], target: true } : { food: pick(decoyFoods), target: false },
  );
  return { stage: 0, bird, rows, cols, cells, targetCount: heart.size };
}

/** 육각형 판 위 자기 자신과 겹치지 않는 무작위 경로 (맞닿은 6칸으로 이동) */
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
