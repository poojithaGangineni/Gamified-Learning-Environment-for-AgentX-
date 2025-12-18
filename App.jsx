import React from 'react';
import { GameProvider } from './contexts/GameContext';
import Layout from './components/Layout/Layout';

function App() {
  return (
    <GameProvider>
      <Layout />
    </GameProvider>
  );
}

export default App;
