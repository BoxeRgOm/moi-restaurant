import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { Mood } from '../components/BirdIllustration';
import { Board } from '../components/Board';
import { CustomerCard } from '../components/CustomerCard';
import { Close } from '../components/icons';
import { TimerBar } from '../components/TimerBar';
import { FOODS } from '../game/foods';
import { createTutorialStage, STAGE_TIME_MS } from '../game/stage';
import { useBackHandler } from '../hooks/useBackHandler';

type Step = {
  /** 밝게 비출 요소(화면 안 CSS 선택자) */
  target: string;
  title: string;
  text: string;
  next?: string;
};

const ANGRY_MS = 2000;

/**
 * 튜토리얼: 게임 화면의 각 부분을 차례로 비추며 설명한 뒤,
 * 꾀꼬리 먹이로 놓인 하트를 한 번에 연결하면 끝난다. 시간은 흐르지 않는다.
 */
/** onClose: 건너뛰기·닫기·'게임으로 가기' → 인트로 화면 */
export function TutorialScreen({ onClose }: { onClose: () => void }) {
  const [stage] = useState(createTutorialStage);
  // 하트 칸은 분홍 바탕으로 미리 보여 준다
  const [heart] = useState(() => new Set(stage.cells.flatMap((c, i) => (c.target ? [i] : []))));
  const { bird } = stage;
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<Mood>('normal');
  const [done, setDone] = useState(false);
  const moodTimer = useRef<number | undefined>(undefined);
  useBackHandler(onClose);

  const foodNames = bird.foods.map((f) => FOODS[f].label).join('와 ');
  const steps: Step[] = [
    {
      target: '.timer',
      title: '남은 시간',
      text: `막대가 다 줄어들기 전에 먹이를 연결해야 해요. 한 스테이지는 ${STAGE_TIME_MS / 1000}초예요. 급한 일이 생기면 왼쪽 위 X를 눌러 잠시 멈출 수 있어요.`,
    },
    {
      target: '.bird-main',
      title: '오늘의 손님',
      text: '이 새에게 먹이를 줘요. 잘못 연결하면 화를 내고, 다 연결하면 기뻐해요. 스테이지마다 손님이 바뀌어요.',
    },
    {
      target: '.bird-foods',
      title: '먹이와 개수',
      text: `손님이 먹는 먹이와 연결해야 할 칸 수예요. ${bird.name}는 ${foodNames}를 먹고, 이번에는 ${stage.targetCount}칸을 연결해야 해요.`,
    },
    {
      target: '.board',
      title: '먹이 연결하기',
      text: '손님이 먹는 먹이 칸만 골라 손가락을 떼지 않고 한 번에 연결해요. 맞닿은 칸으로만 갈 수 있고, 한 번 지난 칸은 다시 지날 수 없어요.',
    },
    {
      target: '.board',
      title: '성공과 실패',
      text: '칸 수를 다 채우고 손을 떼면 성공이에요. 다른 먹이를 지나거나 칸이 모자라면 실패예요. 바로 전 칸으로 되돌아가면 한 칸이 지워져요.',
    },
    {
      target: '.board',
      title: '연습해 볼까요?',
      text: `${bird.name}가 좋아하는 ${foodNames}가 분홍색 하트 모양으로 놓여 있어요. 하트를 한 번에 연결하면 튜토리얼이 끝나요.`,
      next: '해 볼게요',
    },
  ];
  const coaching = step < steps.length;

  const handleFail = () => {
    window.clearTimeout(moodTimer.current);
    setMood('angry');
    moodTimer.current = window.setTimeout(() => setMood('normal'), ANGRY_MS);
  };

  const handleComplete = () => {
    window.clearTimeout(moodTimer.current);
    setMood('happy');
    window.setTimeout(() => setDone(true), 900);
  };

  return (
    <main className="screen game tutorial" style={{ '--bird-bg': bird.color } as CSSProperties}>
      <header className="game-header">
        <button type="button" className="icon-button game-close" aria-label="튜토리얼 닫기" onClick={onClose}>
          <Close size={26} />
        </button>
        <p className="stage-label">{coaching ? '튜토리얼' : '하트 그리기'}</p>
      </header>
      <TimerBar durationMs={STAGE_TIME_MS} paused onEnd={() => {}} />
      <CustomerCard bird={bird} mood={mood} targetCount={stage.targetCount} />
      <Board
        stage={stage}
        disabled={coaching || done}
        cleared={mood === 'happy'}
        onComplete={handleComplete}
        onFail={handleFail}
        hint={heart}
      />

      {coaching && (
        <Coach
          key={step}
          step={steps[step]}
          index={step}
          total={steps.length}
          onNext={() => setStep((s) => s + 1)}
          onSkip={onClose}
        />
      )}

      {done && (
        <div className="overlay is-center" role="dialog" aria-modal="true" aria-labelledby="tutorial-done-title">
          <div className="dialog is-modal">
            <h2 id="tutorial-done-title" className="dialog-title">
              튜토리얼을 마쳤어요
            </h2>
            <p className="dialog-desc">이제 모이식당에 오는 손님들에게 먹이를 연결해 주세요.</p>
            <div className="dialog-actions">
              <button type="button" className="btn btn-primary" onClick={onClose}>
                게임으로 가기
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

type Rect = { top: number; left: number; width: number; height: number };

/** 한 부분만 밝게 비추고 설명 말풍선을 띄운다 */
function Coach({
  step,
  index,
  total,
  onNext,
  onSkip,
}: {
  step: Step;
  index: number;
  total: number;
  onNext: () => void;
  onSkip: () => void;
}) {
  const [rect, setRect] = useState<Rect | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = document.querySelector<HTMLElement>(`.tutorial ${step.target}`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const pad = 6;
      setRect({ top: r.top - pad, left: r.left - pad, width: r.width + pad * 2, height: r.height + pad * 2 });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [step.target]);

  if (!rect) return null;
  const vh = window.innerHeight;
  const below = vh - (rect.top + rect.height);
  // 말풍선은 아래에 자리가 있으면 아래, 없으면 위에 둔다
  const bubbleStyle: CSSProperties =
    below >= 230 ? { top: rect.top + rect.height + 12 } : { bottom: vh - rect.top + 12 };

  return (
    <div className="coach-layer" role="dialog" aria-modal="true" aria-labelledby="coach-title">
      <div className="coach-spot" style={rect} />
      <div className="coach-bubble" style={bubbleStyle}>
        <p className="coach-count">
          {index + 1} / {total}
        </p>
        <h2 id="coach-title" className="coach-title">
          {step.title}
        </h2>
        <p className="coach-text">{step.text}</p>
        <div className="dialog-actions is-row">
          <button type="button" className="btn btn-secondary" onClick={onSkip}>
            건너뛰기
          </button>
          <button type="button" className="btn btn-primary" onClick={onNext}>
            {step.next ?? '다음'}
          </button>
        </div>
      </div>
    </div>
  );
}
