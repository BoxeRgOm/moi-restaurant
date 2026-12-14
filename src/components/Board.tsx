import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { FOODS } from '../game/foods';
import { isAdjacent, type Stage } from '../game/stage';

type Props = {
  stage: Stage;
  disabled: boolean;
  cleared: boolean;
  onComplete: () => void;
};

/**
 * 칸 중심에서 이 반지름(칸 크기 대비) 안을 지날 때만 칸에 들어간 것으로 본다.
 * 대각선으로 그을 때 네 칸이 만나는 모서리를 지나가도 옆 칸이 잡히지 않게 원으로 판정한다.
 */
const HIT_RADIUS = 0.42;

export function Board({ stage, disabled, cleared, onComplete }: Props) {
  const { rows, cols, cells, targetCount } = stage;
  const boardRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<number[]>([]);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const wrongTimer = useRef<number | undefined>(undefined);
  const [path, setPath] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);

  useEffect(() => () => window.clearTimeout(wrongTimer.current), []);

  const commit = () => setPath([...pathRef.current]);

  const fail = (i: number) => {
    drawingRef.current = false;
    pathRef.current = [];
    commit();
    setWrong(i);
    window.clearTimeout(wrongTimer.current);
    wrongTimer.current = window.setTimeout(() => setWrong(null), 450);
  };

  const cellAt = (x: number, y: number): number | null => {
    const rect = boardRef.current!.getBoundingClientRect();
    const pitch = rect.width / cols;
    const lx = x - rect.left;
    const ly = y - rect.top;
    const c = Math.floor(lx / pitch);
    const r = Math.floor(ly / pitch);
    if (c < 0 || c >= cols || r < 0 || r >= rows) return null;
    const dx = lx - (c + 0.5) * pitch;
    const dy = ly - (r + 0.5) * pitch;
    if (Math.hypot(dx, dy) > pitch * HIT_RADIUS) return null;
    return r * cols + c;
  };

  const visit = (i: number) => {
    const p = pathRef.current;
    const last = p[p.length - 1];
    if (i === last) return;
    // 바로 전 칸으로 되돌아가면 한 칸 지우기
    if (p.length >= 2 && i === p[p.length - 2]) {
      p.pop();
      commit();
      return;
    }
    if (!isAdjacent(last, i, cols) || p.includes(i)) return;
    if (!cells[i].target) {
      fail(i);
      return;
    }
    p.push(i);
    commit();
    if (p.length === targetCount) {
      drawingRef.current = false;
      onComplete();
    }
  };

  const handleDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!cells[i].target) {
      fail(i);
      return;
    }
    drawingRef.current = true;
    pathRef.current = [i];
    lastPointRef.current = { x: e.clientX, y: e.clientY };
    commit();
  };

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drawingRef.current || disabled) return;
    const from = lastPointRef.current!;
    const to = { x: e.clientX, y: e.clientY };
    lastPointRef.current = to;
    // 손가락이 빨리 움직여도 칸을 건너뛰지 않도록 사이를 촘촘히 훑는다
    const pitch = boardRef.current!.getBoundingClientRect().width / cols;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / (pitch * 0.2)));
    for (let s = 1; s <= steps && drawingRef.current; s++) {
      const i = cellAt(from.x + ((to.x - from.x) * s) / steps, from.y + ((to.y - from.y) * s) / steps);
      if (i !== null) visit(i);
    }
  };

  const handleUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    // 다 잇지 못하고 손을 떼면 처음부터
    pathRef.current = [];
    commit();
  };

  const inPath = new Set(path);
  const points = path.map((i) => `${(i % cols) + 0.5},${Math.floor(i / cols) + 0.5}`).join(' ');

  return (
    <div
      ref={boardRef}
      className={`board${cleared ? ' is-cleared' : ''}`}
      style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, ['--cols' as string]: cols, ['--rows' as string]: rows }}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      role="grid"
      aria-label={`먹이 타일판, ${targetCount}칸을 한 번에 이어야 해요`}
    >
      {cells.map((cell, i) => (
        <div
          key={i}
          className={`tile${inPath.has(i) ? ' is-selected' : ''}${wrong === i ? ' is-wrong' : ''}`}
          role="gridcell"
          aria-label={FOODS[cell.food].label}
        >
          <span className="tf">{FOODS[cell.food].emoji}</span>
        </div>
      ))}
      {path.length > 1 && (
        <svg className="board-line" viewBox={`0 0 ${cols} ${rows}`} aria-hidden="true">
          <polyline points={points} />
        </svg>
      )}
    </div>
  );
}
