import React, { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

export const useGame = () => useContext(GameContext);

export const GameProvider = ({ children }) => {
  const [activeWorld, setActiveWorld] = useState('maze'); // 'maze', 'puzzle', 'resource'
  
  // Dashboard Stats
  const [stats, setStats] = useState({
    score: 0,
    steps: 0,
    episodes: 0,
    totalReward: 0,
  });

  // Learning Progress (Chart Data)
  const [learningHistory, setLearningHistory] = useState([]);

  // Agent State (Shared conceptual state, though each world might have local representation)
  const [agentState, setAgentState] = useState({
    isLearning: true, // If false, purely exploiting
    explorationRate: 1.0, // Epsilon
    status: 'IDLE', // 'THINKING', 'MOVING', 'LEARNING'
    lastAction: null,
    lastReward: 0,
  });

  const switchWorld = (world) => {
    setActiveWorld(world);
    // Optional: Reset transient stats or keep global score? 
    // "AgentX improves... across multiple environments" -> implies shared learning or persistence.
    // We'll keep the global score accumulating to show "General Intelligence" growth.
  };

  const updateStats = (newStats) => {
    setStats(prev => ({ ...prev, ...newStats }));
  };

  const addLearningData = (episode, reward) => {
    setLearningHistory(prev => [...prev, { episode, reward }].slice(-50)); // Keep last 50 points
  };

  const logAgentAction = (action, reward) => {
    setAgentState(prev => ({
      ...prev,
      lastAction: action,
      lastReward: reward,
      status: 'LEARNING'
    }));
    
    // Quick timeout to reset status to show "pulse" of activity
    setTimeout(() => {
      setAgentState(prev => ({ ...prev, status: 'IDLE' }));
    }, 500);
  };

  return (
    <GameContext.Provider value={{
      activeWorld,
      switchWorld,
      stats,
      updateStats,
      learningHistory,
      addLearningData,
      agentState,
      setAgentState,
      logAgentAction
    }}>
      {children}
    </GameContext.Provider>
  );
};
