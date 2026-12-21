import { useLayoutEffect, useRef, useState } from 'react';
import type { Bird } from '../birds';
import { FOODS } from '../game/foods';
import { BirdIllustration, type Mood } from './BirdIllustration';
import { FoodIcon } from './FoodIcon';

const GAP = 8; // 새 그림·이름과 먹이 표시 사이 최소 간격(px)

/**
 * 게임 화면 위쪽의 손님(새) 카드.
 * 먹이 표시(오른쪽 아래)가 새 그림이나 이름과 겹치면 먹이와 개수를 두 줄로 쌓고,
 * 그래도 겹치면 새 그림 쪽을 왼쪽으로 비킨다.
 */
export function CustomerCard({ bird, mood, targetCount }: { bird: Bird; mood: Mood; targetCount: number }) {
  const figureRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const foodsRef = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);
  const [shift, setShift] = useState(0);
  const [width, setWidth] = useState(() => window.innerWidth);

  useLayoutEffect(() => {
    const onResize = () => {
      setWidth(window.innerWidth);
      setStacked(false);
      setShift(0);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useLayoutEffect(() => {
    // offsetLeft·offsetWidth는 transform(새 그림 비키기)의 영향을 받지 않는 레이아웃 좌표다(.bird-card 기준)
    const fig = figureRef.current?.querySelector<HTMLElement>('.bird-figure');
    const name = nameRef.current;
    const foods = foodsRef.current;
    if (!fig || !name || !foods) return;
    // 그림은 정사각 상자 가운데에 비율을 지켜 들어간다 → 실제로 보이는 폭만 따진다
    const [w, h] = bird.face.size;
    const visibleW = fig.offsetWidth * Math.min(1, w / h);
    const figLeft = figureRef.current!.offsetLeft + fig.offsetLeft;
    const birdLeft = figLeft + (fig.offsetWidth - visibleW) / 2;
    const birdRight = birdLeft + visibleW;
    const nameLeft = figureRef.current!.offsetLeft + name.offsetLeft;
    const nameRight = nameLeft + name.offsetWidth;
    const overlap = Math.max(birdRight, nameRight) + GAP - foods.offsetLeft;
    if (!stacked) {
      if (overlap > 0) setStacked(true);
      return;
    }
    const room = Math.max(0, Math.min(birdLeft, nameLeft) - GAP);
    setShift(overlap > 0 ? -Math.round(Math.min(overlap, room)) : 0);
  }, [bird, stacked, width]);

  return (
    <section
      className="bird-card"
      aria-label={`${bird.name}의 먹이: ${bird.foods.map((f) => FOODS[f].label).join(', ')}, ${targetCount}개`}
    >
      <div ref={figureRef} className="bird-main" style={shift ? { transform: `translateX(${shift}px)` } : undefined}>
        <BirdIllustration bird={bird} size={115} mood={mood} />
        <p ref={nameRef} className="bird-name">
          {bird.name}
        </p>
      </div>
      <div ref={foodsRef} className={`bird-foods${stacked ? ' is-stacked' : ''}`}>
        <div className="food-chips">
          {bird.foods.map((f) => (
            <span key={f} className="food-chip">
              <FoodIcon food={f} />
            </span>
          ))}
        </div>
        <span className="food-count">x {targetCount}</span>
      </div>
    </section>
  );
}
