import type { Bird } from '../birds';

/** 새 일러스트. 그림 파일은 src/birds/images/에 있다. */
export function BirdIllustration({ bird, size = 140 }: { bird: Bird; size?: number }) {
  return <img className="bird-img" src={bird.image} width={size} height={size} alt="" draggable={false} />;
}
