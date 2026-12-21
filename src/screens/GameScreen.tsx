import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Mood } from '../components/BirdIllustration';
import { CustomerCard } from '../components/CustomerCard';
import { Board } from '../components/Board';
import { TimerBar } from '../components/TimerBar';
import { Close } from '../components/icons';
import { createStage, STAGE_TIME_MS } from '../game/stage';
import { usePauseTriggers } from '../hooks/usePauseTriggers';

type Status = 'playing' | 'cleared' | 'over';

const ANGRY_MS = 2000;
const HAPPY_MS = 1200;

type Props = {
  onExit: () => void;
  /** 스테이지에 도달할 때마다 알린다(최고 기록 저장용) */
  onStage?: (stage: number) => void;
};

export function GameScreen({ onExit, onStage }: Props) {
  const [stage, setStage] = useState(() => createStage(1));
  const [status, setStatus] = useState<Status>('playing');
  const [run, setRun] = useState(0); // 다시 하기 때마다 타이머를 새로 마운트
  // 앱이 백그라운드로 가면 일시정지. 카운트다운 중에 나갔다면 멈춘 채로 시작한다.
  const [paused, setPaused] = useState(() => document.visibilityState === 'hidden');
  const nextTimer = useRef<number | undefined>(undefined);
  // 새 표정: 실패하면 화난 표정 2초, 성공하면 기분 좋은 표정으로 다음 스테이지까지
  const [mood, setMood] = useState<Mood>('normal');
  const moodTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(nextTimer.current);
      window.clearTimeout(moodTimer.current);
    },
    [],
  );

  useEffect(() => {
    onStage?.(stage.stage);
  }, [stage.stage, onStage]);

  usePauseTriggers({
    onPause: () => {
      if (status !== 'over') setPaused(true);
    },
    // 게임 중 뒤로가기 → 일시정지, 일시정지·결과 화면에서 뒤로가기 → 처음으로
    onBack: () => {
      if (paused || status === 'over') onExit();
      else setPaused(true);
    },
  });

  const frozen = status !== 'playing' || paused;

  const handleFail = () => {
    window.clearTimeout(moodTimer.current);
    setMood('angry');
    moodTimer.current = window.setTimeout(() => setMood('normal'), ANGRY_MS);
  };

  const handleComplete = () => {
    window.clearTimeout(moodTimer.current);
    setMood('happy');
    setStatus('cleared');
    nextTimer.current = window.setTimeout(() => {
      setStage((s) => createStage(s.stage + 1, s.bird.id));
      setStatus('playing');
      setMood('normal');
    }, HAPPY_MS);
  };

  const handleRetry = () => {
    window.clearTimeout(moodTimer.current);
    setMood('normal');
    setStage(createStage(1));
    setStatus('playing');
    setRun((r) => r + 1);
  };

  const { bird } = stage;

  return (
    <main className="screen game" style={{ '--bird-bg': bird.color } as CSSProperties}>
      {/* 오른쪽 위는 토스 앱의 더보기·닫기(X) 버튼 자리라 비워 둔다 */}
      <header className="game-header">
        <button
          type="button"
          className="icon-button game-close"
          aria-label="일시정지"
          disabled={status === 'over'}
          onClick={() => setPaused(true)}
        >
          <Close size={26} />
        </button>
        <p className="stage-label">스테이지 {stage.stage}</p>
      </header>
      <TimerBar
        key={`timer-${run}-${stage.stage}`}
        durationMs={STAGE_TIME_MS}
        paused={frozen}
        onEnd={() => setStatus('over')}
      />

      <CustomerCard key={`card-${run}-${stage.stage}`} bird={bird} mood={mood} targetCount={stage.targetCount} />

      <Board
        key={`board-${run}-${stage.stage}`}
        stage={stage}
        disabled={frozen}
        cleared={status === 'cleared'}
        concealed={paused && status !== 'over'}
        onComplete={handleComplete}
        onFail={handleFail}
      />

      {paused && status !== 'over' && (
        <div className="pause-screen" role="dialog" aria-modal="true" aria-labelledby="pause-title">
          <div className="pause-content">
            <h2 id="pause-title" className="pause-title">일시정지</h2>
            <p className="pause-stage">현재 스테이지 : {stage.stage}</p>
            <div className="dialog-actions is-row">
              <button type="button" className="btn btn-secondary" onClick={onExit}>
                그만하기
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setPaused(false)}>
                계속하기
              </button>
            </div>
          </div>
        </div>
      )}

      {status === 'over' && (
        <div className="overlay is-center" role="dialog" aria-modal="true" aria-labelledby="over-title">
          <div className="dialog is-modal">
            <h2 id="over-title" className="dialog-title">시간이 다 됐어요</h2>
            <p className="result-label">도달한 스테이지</p>
            <p className="result-stage">{stage.stage}</p>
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
