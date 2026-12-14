import { BirdIllustration } from '../components/BirdIllustration';
import { BIRDS } from '../birds';
import { ALL_FOODS, FOODS } from '../game/foods';

const heroBird = BIRDS.find((b) => b.id === 'sparrow') ?? BIRDS[0];

export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="screen intro">
      <h1 className="intro-title">모이식당</h1>
      <p className="intro-desc">새가 먹는 모이만 골라 한 번에 이어 주세요</p>

      <button type="button" className="btn btn-primary intro-start" onClick={onStart}>
        게임 시작
      </button>

      <div className="intro-art">
        <BirdIllustration bird={heroBird} size={180} />
        <div className="intro-foods tf" aria-hidden="true">
          {ALL_FOODS.map((f) => (
            <span key={f}>{FOODS[f].emoji}</span>
          ))}
        </div>
      </div>
    </main>
  );
}
