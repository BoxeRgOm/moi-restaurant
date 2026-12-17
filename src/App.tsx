import { useCallback, useState } from 'react';
import './App.css';
import { useSafeAreaVars } from './hooks/useSafeAreaVars';
import { CountdownScreen } from './screens/CountdownScreen';
import { GameScreen } from './screens/GameScreen';
import { IntroScreen } from './screens/IntroScreen';

type Screen = 'intro' | 'countdown' | 'game';

function App() {
  useSafeAreaVars();
  const [screen, setScreen] = useState<Screen>('intro');
  const startGame = useCallback(() => setScreen('game'), []);

  if (screen === 'intro') return <IntroScreen onStart={() => setScreen('countdown')} />;
  if (screen === 'countdown') return <CountdownScreen onDone={startGame} />;
  return <GameScreen onExit={() => setScreen('intro')} />;
}

export default App;
