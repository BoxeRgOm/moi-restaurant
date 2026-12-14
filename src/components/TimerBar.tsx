type Props = {
  durationMs: number;
  paused: boolean;
  onEnd: () => void;
};

/** CSS 애니메이션으로 줄어드는 시간 바. 다시 시작하려면 key를 바꿔 새로 마운트한다. */
export function TimerBar({ durationMs, paused, onEnd }: Props) {
  return (
    <div className="timer" role="timer" aria-label="남은 시간">
      <div
        className={`timer-fill${paused ? ' is-paused' : ''}`}
        style={{ animationDuration: `${durationMs}ms` }}
        onAnimationEnd={onEnd}
      />
    </div>
  );
}
