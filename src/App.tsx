import { useState } from 'react';
import './App.css';
import { GameScreen } from './screens/GameScreen';
import { IntroScreen } from './screens/IntroScreen';

function App() {
  const [screen, setScreen] = useState<'intro' | 'game'>('intro');

  return screen === 'intro' ? (
    <IntroScreen onStart={() => setScreen('game')} />
  ) : (
    <GameScreen onExit={() => setScreen('intro')} />
  );
}

export default App;
