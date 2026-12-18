import { useEffect, useState, type CSSProperties } from 'react';

const STEPS = ['3', '2', '1', 'Start'];
const STEP_MS = 800;

/** 게임 시작 전 3, 2, 1, Start를 한 글자씩 보여 준다 */
export function CountdownScreen({ color, onDone }: { color: string; onDone: () => void }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (index < STEPS.length - 1) setIndex(index + 1);
      else onDone();
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [index, onDone]);

  const word = STEPS[index];
  return (
    <main className="screen countdown" style={{ '--bird-bg': color } as CSSProperties} aria-live="assertive">
      <p key={word} className={`countdown-word${word === 'Start' ? ' is-start' : ''}`}>
        {word}
      </p>
    </main>
  );
}
