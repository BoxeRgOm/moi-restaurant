import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { FOODS } from '../game/foods';
import { vibrateFail, vibrateSuccess } from '../game/haptics';
import { FoodIcon } from './FoodIcon';
import { boardSize, cellAtPoint, center, hexPoints, isAdjacent, tint } from '../game/hex';
import type { Stage } from '../game/stage';

type Props = {
  stage: Stage;
  disabled: boolean;
  cleared: boolean;
  /** 일시정지 중에는 타일 그림을 가린다 */
  concealed?: boolean;
  onComplete: () => void;
  /** 한붓그리기에 실패했을 때 */
  onFail?: () => void;
  /** 바탕색으로 미리 보여 줄 칸(튜토리얼 하트) */
  hint?: ReadonlySet<number>;
};

/**
 * 칸 중심에서 이 반지름(육각형 폭 대비) 안을 지날 때만 칸에 들어간 것으로 본다.
 * 이웃 칸 중심끼리는 1만큼 떨어져 있어서, 경계 근처를 스칠 때 옆 칸이 잘못 잡히지 않는다.
 */
const HIT_RADIUS = 0.42;
/** 선택·실패 표시 테두리를 칸 안쪽으로 들이는 정도 (폭 대비) */
const MARK_INSET = 0.07;

export function Board({ stage, disabled, cleared, concealed = false, onComplete, onFail, hint }: Props) {
  const { rows, cols, cells, targetCount } = stage;
  const size = boardSize(rows, cols);
  const boardRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<number[]>([]);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const failTimer = useRef<number | undefined>(undefined);
  const [path, setPath] = useState<number[]>([]);
  /** 실패로 빨갛게 보여 줄 칸들 */
  const [wrong, setWrong] = useState<number[]>([]);
  const [result, setResult] = useState<'success' | 'fail' | null>(null);

  useEffect(() => () => window.clearTimeout(failTimer.current), []);

  const commit = () => setPath([...pathRef.current]);

  const reset = () => {
    drawingRef.current = false;
    pathRef.current = [];
    commit();
  };

  /** 실패: 진동, 해당 칸을 빨갛게, '실패' 표시 후 처음부터 */
  const fail = (cellsToMark: number[]) => {
    reset();
    vibrateFail();
    onFail?.();
    setWrong(cellsToMark);
    setResult('fail');
    window.clearTimeout(failTimer.current);
    failTimer.current = window.setTimeout(() => {
      setWrong([]);
      setResult(null);
    }, 700);
  };

  /** 화면 좌표 → 칸 번호 */
  const cellAt = (x: number, y: number): number | null => {
    const rect = boardRef.current!.getBoundingClientRect();
    const unit = rect.width / size.width; // 육각형 폭 1이 화면에서 몇 px인지
    return cellAtPoint((x - rect.left) / unit, (y - rect.top) / unit, rows, cols, HIT_RADIUS);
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
    if (!isAdjacent(last, i, rows, cols) || p.includes(i)) return;
    if (!cells[i].target) {
      fail([...p, i]);
      return;
    }
    p.push(i);
    commit();
  };

  const handleDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    const i = cellAt(e.clientX, e.clientY);
    if (i === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!cells[i].target) {
      fail([i]);
      return;
    }
    window.clearTimeout(failTimer.current);
    setWrong([]);
    setResult(null);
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
    const pitch = boardRef.current!.getBoundingClientRect().width / size.width;
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / (pitch * 0.2)));
    for (let s = 1; s <= steps && drawingRef.current; s++) {
      const i = cellAt(from.x + ((to.x - from.x) * s) / steps, from.y + ((to.y - from.y) * s) / steps);
      if (i !== null) visit(i);
    }
  };

  // 손을 뗐을 때 성공 여부를 판정한다
  const handleUp = () => {
    if (!drawingRef.current) return;
    if (disabled) {
      reset();
      return;
    }
    const p = pathRef.current;
    if (p.length === targetCount) {
      drawingRef.current = false;
      setResult('success');
      vibrateSuccess();
      onComplete();
    } else if (p.length >= 2) {
      fail([...p]);
    } else {
      reset(); // 한 칸만 누르고 뗀 것은 실수로 보고 조용히 지운다
    }
  };

  // 일시정지 등으로 터치가 끊기면 판정 없이 지운다
  const handleCancel = () => {
    if (drawingRef.current) reset();
  };

  const inPath = new Set(path);
  const points = path
    .map((i) => {
      const p = center(i, cols);
      return `${p.x.toFixed(3)},${p.y.toFixed(3)}`;
    })
    .join(' ');
  const marked = [...path.map((i) => ({ i, kind: 'selected' })), ...wrong.map((i) => ({ i, kind: 'wrong' }))];

  return (
    <div
      ref={boardRef}
      className={`board${cleared ? ' is-cleared' : ''}${concealed ? ' is-concealed' : ''}`}
      style={{ ['--aspect' as string]: size.width / size.height, ['--hex-cols' as string]: size.width }}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleCancel}
    >
      <svg
        className="board-svg"
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="grid"
        aria-label={`먹이 타일판, ${targetCount}칸을 한 번에 이어야 해요`}
      >
        {/* 타일: 간격 없이 맞닿고, 테두리 선과 3가지 바탕색으로 구분한다 */}
        {cells.map((cell, i) => (
          <g
            key={i}
            className={`tile${inPath.has(i) ? ' is-selected' : ''}${wrong.includes(i) ? ' is-wrong' : ''}`}
            role="gridcell"
            aria-label={FOODS[cell.food].label}
          >
            <polygon className={`hex tint-${tint(i, cols)}${hint?.has(i) ? ' is-hint' : ''}`} points={hexPoints(i, cols)} />
          </g>
        ))}
        {/* 선택·실패 테두리는 이웃 타일에 가려지지 않게 맨 위에 그린다 */}
        {marked.map(({ i, kind }) => (
          <polygon key={`${kind}-${i}`} className={`hex-mark is-${kind}`} points={hexPoints(i, cols, MARK_INSET)} />
        ))}
        {path.length > 1 && <polyline className="board-line" points={points} />}
      </svg>
      {/*
        먹이 그림은 SVG <text> 대신 HTML로 얹는다.
        iOS WebView는 SVG 글자의 세로 정렬(dominant-baseline)을 제대로 따르지 않아 그림이 위로 붙었다.
      */}
      <div className="board-emojis" aria-hidden="true">
        {cells.map((cell, i) => {
          const p = center(i, cols);
          return (
            <span
              key={i}
              className="hex-emoji"
              style={{ left: `${(p.x / size.width) * 100}%`, top: `${(p.y / size.height) * 100}%` }}
            >
              <FoodIcon food={cell.food} />
            </span>
          );
        })}
      </div>
      {result && (
        <p key={result} className={`board-result is-${result}`} role="status">
          {result === 'success' ? '성공!' : '실패'}
        </p>
      )}
    </div>
  );
}
