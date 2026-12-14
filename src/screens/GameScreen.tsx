import { useEffect, useRef, useState } from 'react';
import { BirdIllustration } from '../components/BirdIllustration';
import { Board } from '../components/Board';
import { TimerBar } from '../components/TimerBar';
import { FOODS } from '../game/foods';
import { createStage, STAGE_TIME_MS } from '../game/stage';

type Status = 'playing' | 'cleared' | 'over';

export function GameScreen({ onExit }: { onExit: () => void }) {
  const [stage, setStage] = useState(() => createStage(1));
  const [status, setStatus] = useState<Status>('playing');
  const [run, setRun] = useState(0); // 다시 하기 때마다 타이머를 새로 마운트
  const nextTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(nextTimer.current), []);

  const handleComplete = () => {
    setStatus('cleared');
    nextTimer.current = window.setTimeout(() => {
      setStage((s) => createStage(s.stage + 1, s.bird.id));
      setStatus('playing');
    }, 800);
  };

  const handleRetry = () => {
    setStage(createStage(1));
    setStatus('playing');
    setRun((r) => r + 1);
  };

  const { bird } = stage;

  return (
    <main className="screen game">
      <TimerBar
        key={`timer-${run}-${stage.stage}`}
        durationMs={STAGE_TIME_MS}
        paused={status !== 'playing'}
        onEnd={() => setStatus('over')}
      />

      <p className="stage-label">스테이지 {stage.stage}</p>

      <section className="bird-card" aria-label={`${bird.name}의 먹이: ${bird.foods.map((f) => FOODS[f].label).join(', ')}`}>
        <BirdIllustration bird={bird} size={96} />
        <p className="bird-name">{bird.name}</p>
        <div className="bird-foods">
          {bird.foods.map((f) => (
            <span key={f} className="food-chip">
              <span className="tf">{FOODS[f].emoji}</span>
            </span>
          ))}
        </div>
        {status === 'cleared' && <p className="cleared-badge">성공!</p>}
      </section>

      <Board key={`board-${run}-${stage.stage}`} stage={stage} disabled={status !== 'playing'} cleared={status === 'cleared'} onComplete={handleComplete} />

      {status === 'over' && (
        <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="over-title">
          <div className="dialog">
            <h2 id="over-title" className="dialog-title">시간이 다 됐어요</h2>
            <p className="dialog-desc">스테이지 {stage.stage}까지 도전했어요</p>
            <div className="dialog-actions">
              <button type="button" className="btn btn-primary" onClick={handleRetry}>
                다시 하기
              </button>
              <button type="button" className="btn btn-secondary" onClick={onExit}>
                처음으로
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
