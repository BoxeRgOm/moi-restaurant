import { useCallback, useEffect, useState } from 'react';
import './App.css';
import { randomBird } from './birds';
import { loadRecords, saveBestStage, saveTutorialDone } from './game/records';
import { useSafeAreaVars } from './hooks/useSafeAreaVars';
import { CountdownScreen } from './screens/CountdownScreen';
import { GameScreen } from './screens/GameScreen';
import { GuestsScreen } from './screens/GuestsScreen';
import { IntroScreen } from './screens/IntroScreen';
import { TutorialScreen } from './screens/TutorialScreen';

type Screen = 'loading' | 'tutorial' | 'intro' | 'countdown' | 'game' | 'guests';

function App() {
  useSafeAreaVars();
  // 기록을 읽는 동안은 빈 화면. 처음 들어온 사용자는 튜토리얼부터 본다.
  const [screen, setScreen] = useState<Screen>('loading');
  const [bestStage, setBestStage] = useState(0);
  // 인트로에 보여 줄 새. 처음으로 돌아올 때마다 다른 새로 바뀐다.
  const [introBird, setIntroBird] = useState(() => randomBird());

  useEffect(() => {
    let alive = true;
    loadRecords().then((r) => {
      if (!alive) return;
      setBestStage(r.bestStage);
      setScreen(r.tutorialDone ? 'intro' : 'tutorial');
    });
    return () => {
      alive = false;
    };
  }, []);

  const startGame = useCallback(() => setScreen('game'), []);
  const backToIntro = () => {
    setIntroBird((b) => randomBird(b.id));
    setScreen('intro');
  };
  const handleStage = useCallback((stage: number) => {
    setBestStage((best) => {
      if (stage <= best) return best;
      saveBestStage(stage);
      return stage;
    });
  }, []);
  const closeTutorial = () => {
    saveTutorialDone();
    setScreen('intro');
  };

  if (screen === 'loading') return <main className="screen" />;
  if (screen === 'tutorial') return <TutorialScreen onClose={closeTutorial} />;
  if (screen === 'intro')
    return (
      <IntroScreen
        bird={introBird}
        bestStage={bestStage}
        onStart={() => setScreen('countdown')}
        onGuests={() => setScreen('guests')}
        onTutorial={() => setScreen('tutorial')}
      />
    );
  if (screen === 'guests') return <GuestsScreen start={introBird} onClose={() => setScreen('intro')} />;
  if (screen === 'countdown') return <CountdownScreen color={introBird.color} onDone={startGame} />;
  return <GameScreen onExit={backToIntro} onStage={handleStage} />;
}

export default App;
