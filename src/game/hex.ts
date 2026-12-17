/**
 * 육각형 타일판 기하.
 * - 꼭짓점이 위로 가는(pointy-top) 육각형, 홀수 행이 반 칸 오른쪽으로 밀린 벌집 배치(odd-r)
 * - 좌표 단위는 "육각형 폭 = 1". 화면에서는 SVG viewBox로 늘려 그린다.
 * - 칸 번호 i = row * cols + col
 */

/** 폭 1인 육각형의 높이 */
export const HEX_H = 2 / Math.sqrt(3);
/** 행 사이 세로 간격 (육각형 높이의 3/4) */
export const ROW_STEP = HEX_H * 0.75;

export function boardSize(rows: number, cols: number) {
  return { width: cols + 0.5, height: (rows - 1) * ROW_STEP + HEX_H };
}

export function center(i: number, cols: number) {
  const r = Math.floor(i / cols);
  const c = i % cols;
  return { x: c + 0.5 + (r % 2 ? 0.5 : 0), y: r * ROW_STEP + HEX_H / 2 };
}

/** 육각형 꼭짓점 (SVG points 문자열). inset만큼 안쪽으로 줄인다. */
export function hexPoints(i: number, cols: number, inset = 0) {
  const { x, y } = center(i, cols);
  const s = 1 - inset * 2; // 폭 기준 축소 비율
  const hw = 0.5 * s;
  const R = (HEX_H / 2) * s;
  return [
    [x, y - R],
    [x + hw, y - R / 2],
    [x + hw, y + R / 2],
    [x, y + R],
    [x - hw, y + R / 2],
    [x - hw, y - R / 2],
  ]
    .map(([px, py]) => `${px.toFixed(3)},${py.toFixed(3)}`)
    .join(' ');
}

/** 맞닿은 6칸 */
export function neighbors(i: number, rows: number, cols: number): number[] {
  const r = Math.floor(i / cols);
  const c = i % cols;
  const shift = r % 2; // 홀수 행은 오른쪽으로 밀려 있어 위·아래 이웃의 열이 하나 오른쪽이다
  const deltas = [
    [0, -1],
    [0, 1],
    [-1, shift - 1],
    [-1, shift],
    [1, shift - 1],
    [1, shift],
  ];
  const out: number[] = [];
  for (const [dr, dc] of deltas) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc);
  }
  return out;
}

export function isAdjacent(a: number, b: number, rows: number, cols: number) {
  return neighbors(a, rows, cols).includes(b);
}

/**
 * 판 좌표(x, y)에 있는 칸. 칸 중심에서 hitRadius(폭 대비) 안일 때만 그 칸으로 본다.
 * 두 칸 경계 근처를 지날 때 엉뚱한 칸이 잡히지 않게 하려는 것이다.
 */
export function cellAtPoint(x: number, y: number, rows: number, cols: number, hitRadius: number): number | null {
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < rows * cols; i++) {
    const p = center(i, cols);
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return bestDist <= hitRadius ? best : null;
}

/** 맞닿은 칸끼리 같은 색이 되지 않는 3색 구분 (0·1·2) */
export function tint(i: number, cols: number) {
  const r = Math.floor(i / cols);
  const q = (i % cols) - (r - (r & 1)) / 2; // odd-r → axial
  return (((q - r) % 3) + 3) % 3;
}
