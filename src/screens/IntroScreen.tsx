import type { CSSProperties } from 'react';
import type { Bird } from '../birds';
import { BirdCard } from '../components/BirdIllustration';
import { FoodIcon } from '../components/FoodIcon';
import { IntroMenu } from '../components/IntroMenu';
import { FOODS } from '../game/foods';

/** 인트로: 16마리 중 한 마리의 원본 일러스트를 엽서처럼 보여 준다 */
type Props = {
  bird: Bird;
  bestStage: number;
  onStart: () => void;
  onGuests: () => void;
  onTutorial: () => void;
};

export function IntroScreen({ bird, bestStage, onStart, onGuests, onTutorial }: Props) {
  return (
    <main className="screen intro" style={{ '--bird-bg': bird.color } as CSSProperties}>
      <IntroMenu bestStage={bestStage} onGuests={onGuests} onTutorial={onTutorial} />
      <header className="intro-head">
        <h1 className="intro-title">모이식당</h1>
        <p className="intro-desc">새가 먹는 모이만 골라 한 번에 이어 주세요</p>
      </header>

      <figure className="postcard">
        <div className="postcard-art">
          <BirdCard bird={bird} />
        </div>
        <figcaption className="postcard-caption">
          <span className="postcard-label">오늘의 손님</span>
          <span className="postcard-name">{bird.name}</span>
          <span className="postcard-foods" aria-label={`먹이: ${bird.foods.map((f) => FOODS[f].label).join(', ')}`}>
            {bird.foods.map((f) => (
              <FoodIcon key={f} food={f} />
            ))}
          </span>
        </figcaption>
      </figure>

      <button type="button" className="btn btn-primary intro-start" onClick={onStart}>
        게임 시작
      </button>
    </main>
  );
}
