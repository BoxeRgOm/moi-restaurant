import { useRef, useState, type CSSProperties } from 'react';
import { BIRDS, type Bird } from '../birds';
import { BirdCard } from '../components/BirdIllustration';
import { FoodIcon } from '../components/FoodIcon';
import { ChevronLeft, ChevronRight } from '../components/icons';
import { FOODS } from '../game/foods';
import { useBackHandler } from '../hooks/useBackHandler';

const SWIPE_PX = 40;

/** 모이식당 손님들: 새 일러스트를 한 장씩 넘겨 본다 */
export function GuestsScreen({ start, onClose }: { start: Bird; onClose: () => void }) {
  const [index, setIndex] = useState(() => Math.max(0, BIRDS.findIndex((b) => b.id === start.id)));
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const downX = useRef<number | null>(null);
  useBackHandler(onClose);

  const bird = BIRDS[index];
  const go = (step: 1 | -1) => {
    setDir(step > 0 ? 'next' : 'prev');
    setIndex((i) => (i + step + BIRDS.length) % BIRDS.length);
  };

  return (
    <main className="screen guests" style={{ '--bird-bg': bird.color } as CSSProperties}>
      <header className="guests-head">
        <button type="button" className="icon-button" aria-label="처음 화면으로" onClick={onClose}>
          <ChevronLeft size={26} />
        </button>
        <h1 className="guests-title">모이식당 손님들</h1>
      </header>

      <div
        className="guests-stage"
        onPointerDown={(e) => (downX.current = e.clientX)}
        onPointerUp={(e) => {
          if (downX.current === null) return;
          const dx = e.clientX - downX.current;
          downX.current = null;
          if (dx <= -SWIPE_PX) go(1);
          else if (dx >= SWIPE_PX) go(-1);
        }}
        onPointerCancel={() => (downX.current = null)}
      >
        <figure key={bird.id} className={`postcard guests-card from-${dir}`}>
          <div className="postcard-art guests-art">
            <BirdCard bird={bird} />
          </div>
        </figure>
      </div>

      <section className="guests-info" aria-live="polite">
        <p className="guests-name">
          {bird.name}
          <span className="guests-season">{bird.season}</span>
        </p>
        <p className="guests-meta">
          몸길이 {bird.length}
          {bird.habitat && <> · {bird.habitat}</>}
        </p>
        <ul className="guests-foods" aria-label="먹이">
          {bird.foods.map((f) => (
            <li key={f} className="guests-food">
              <FoodIcon food={f} />
              {FOODS[f].label}
            </li>
          ))}
        </ul>
      </section>

      <nav className="guests-nav" aria-label="손님 넘기기">
        <button type="button" className="icon-button is-round" aria-label="이전 손님" onClick={() => go(-1)}>
          <ChevronLeft size={26} />
        </button>
        <span className="guests-count">
          {index + 1} / {BIRDS.length}
        </span>
        <button type="button" className="icon-button is-round" aria-label="다음 손님" onClick={() => go(1)}>
          <ChevronRight size={26} />
        </button>
      </nav>
    </main>
  );
}
