import { useCallback, useState } from 'react';
import './App.css';
import { randomBird } from './birds';
import { useSafeAreaVars } from './hooks/useSafeAreaVars';
import { CountdownScreen } from './screens/CountdownScreen';
import { GameScreen } from './screens/GameScreen';
import { GuestsScreen } from './screens/GuestsScreen';
import { IntroScreen } from './screens/IntroScreen';

type Screen = 'intro' | 'countdown' | 'game' | 'guests';

function App() {
  useSafeAreaVars();
  const [screen, setScreen] = useState<Screen>('intro');
  // 인트로에 보여 줄 새. 처음으로 돌아올 때마다 다른 새로 바뀐다.
  const [introBird, setIntroBird] = useState(() => randomBird());
  const startGame = useCallback(() => setScreen('game'), []);
  const backToIntro = () => {
    setIntroBird((b) => randomBird(b.id));
    setScreen('intro');
  };

  if (screen === 'intro')
    return <IntroScreen bird={introBird} onStart={() => setScreen('countdown')} onGuests={() => setScreen('guests')} />;
  if (screen === 'guests') return <GuestsScreen start={introBird} onClose={() => setScreen('intro')} />;
  if (screen === 'countdown') return <CountdownScreen color={introBird.color} onDone={startGame} />;
  return <GameScreen onExit={backToIntro} />;
}

export default App;
