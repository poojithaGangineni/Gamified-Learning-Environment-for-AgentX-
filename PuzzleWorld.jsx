import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '../contexts/GameContext';
import { QLearningAgent } from '../ai/QLearningAgent';
import { Play, Pause, RefreshCw } from 'lucide-react';

const SIZE = 3;
const ACTIONS = Array.from({ length: SIZE * SIZE }, (_, i) => `TOGGLE_${i}`);

const PuzzleWorld = () => {
    const { updateStats, addLearningData, logAgentAction } = useGame();
    const [grid, setGrid] = useState(Array(SIZE * SIZE).fill(false)); // Current state
    const [target, setTarget] = useState(Array(SIZE * SIZE).fill(false)); // Goal state
    const [isRunning, setIsRunning] = useState(false);
    const [episode, setEpisode] = useState(0);

    const agentRef = useRef(new QLearningAgent(ACTIONS, 0.2, 0.8, 0.5)); // Higher alpha for quick learning
    const timerRef = useRef(null);

    // Initialize random target
    useEffect(() => {
        resetPuzzle();
    }, []);

    const resetPuzzle = () => {
        const newTarget = Array(SIZE * SIZE).fill(null).map(() => Math.random() > 0.5);
        setTarget(newTarget);
        setGrid(Array(SIZE * SIZE).fill(false)); // Reset agent grid
        setEpisode(prev => prev + 1);
        updateStats({ episodes: episode + 1 });
    };

    const step = useCallback(() => {
        const agent = agentRef.current;
        // State is diff pattern: "01001" where 1 means matcha/mismatch
        // Actually simplest state for Q: "CurrentGrid + TargetGrid" is too large (2^18).
        // Reduced State: "MismatchMask" (Which bits are wrong). 2^9 = 512 states. Trivial for Q.

        const mismatchMask = grid.map((val, i) => val !== target[i] ? '1' : '0').join('');

        const action = agent.chooseAction(mismatchMask);
        const actionIdx = parseInt(action.split('_')[1]);

        // Apply
        const newGrid = [...grid];
        newGrid[actionIdx] = !newGrid[actionIdx];

        // Reward calculation
        // +10 if action fixed a bit, -10 if broke it.
        // +100 if solved.
        const wasCorrect = grid[actionIdx] === target[actionIdx];
        const isNowCorrect = newGrid[actionIdx] === target[actionIdx];

        let reward = -1; // Time step penalty
        if (isNowCorrect && !wasCorrect) reward = 10;
        if (!isNowCorrect && wasCorrect) reward = -10;

        const isSolved = newGrid.every((v, i) => v === target[i]);
        if (isSolved) reward = 100;

        const newMismatchMask = newGrid.map((val, i) => val !== target[i] ? '1' : '0').join('');

        // Learn
        agent.learn(mismatchMask, action, reward, newMismatchMask);

        // Update UI
        setGrid(newGrid);
        logAgentAction(action, reward);
        updateStats(prev => ({
            score: prev.score + reward,
            totalReward: prev.totalReward + reward
        }));

        if (isSolved) {
            addLearningData(episode, reward);
            setTimeout(resetPuzzle, 500); // Small pause then reset
        }

    }, [grid, target, episode, logAgentAction, updateStats, addLearningData]);

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(step, 200); // Faster than maze
        }
        return () => clearInterval(timerRef.current);
    }, [isRunning, step]);

    return (
        <div className="game-container" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '600px', marginBottom: '1rem' }}>
                <h2 className="neon-text-purple">Pattern Matching</h2>
                <button onClick={() => setIsRunning(!isRunning)} className="panel" style={{ padding: '8px 16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {isRunning ? <Pause size={16} /> : <Play size={16} />}
                </button>
            </div>

            <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
                {/* Target */}
                <div style={{ textAlign: 'center' }}>
                    <h4 style={{ marginBottom: '10px', color: '#aaa' }}>Target Pattern</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
                        {target.map((active, i) => (
                            <div key={i} style={{
                                width: '40px', height: '40px',
                                background: active ? 'var(--neon-purple)' : '#222',
                                border: '1px solid #444',
                                opacity: active ? 1 : 0.3
                            }} />
                        ))}
                    </div>
                </div>

                <div style={{ fontSize: '2rem', color: '#555' }}>→</div>

                {/* Agent */}
                <div style={{ textAlign: 'center' }}>
                    <h4 style={{ marginBottom: '10px', color: 'var(--neon-blue)' }}>Agent State</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '5px' }}>
                        {grid.map((active, i) => (
                            <div key={i} className="transition-all" style={{
                                width: '60px', height: '60px',
                                background: active ? 'var(--neon-blue)' : '#222',
                                border: '1px solid #555',
                                boxShadow: active ? '0 0 15px var(--neon-blue)' : 'none',
                                borderRadius: '4px'
                            }} />
                        ))}
                    </div>
                </div>
            </div>

            <p style={{ marginTop: '2rem', maxWidth: '500px', textAlign: 'center', color: '#777' }}>
                AgentX learns which bits to toggle to match the target. Reward is given for correcting a bit, penalty for breaking one.
            </p>
        </div>
    );
};

export default PuzzleWorld;
