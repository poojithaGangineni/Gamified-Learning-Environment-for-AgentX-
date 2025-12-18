import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '../contexts/GameContext';
import { QLearningAgent } from '../ai/QLearningAgent';
import clsx from 'clsx';
import { Play, Pause, RefreshCw } from 'lucide-react';

const BOARD_SIZE = 10;
const INITIAL_AGENT_POS = { x: 0, y: 0 };
const GOAL_POS = { x: 9, y: 9 };
// Simple static obstacles for now
const OBSTACLES = [
    { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 },
    { x: 5, y: 5 }, { x: 6, y: 5 }, { x: 7, y: 5 },
    { x: 8, y: 1 }, { x: 8, y: 2 },
    { x: 1, y: 8 }, { x: 2, y: 8 }, { x: 3, y: 8 },
];
const TRAPS = [
    { x: 4, y: 2 }, { x: 6, y: 6 }
];

const ACTIONS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

const MazeWorld = () => {
    const { updateStats, addLearningData, logAgentAction, setAgentState } = useGame();
    const [agentPos, setAgentPos] = useState(INITIAL_AGENT_POS);
    const [isRunning, setIsRunning] = useState(false);
    const [speed, setSpeed] = useState(100); // ms per step
    const [episodeCount, setEpisodeCount] = useState(0);

    // Agent Ref to persist between renders
    const agentRef = useRef(new QLearningAgent(ACTIONS));
    const timerRef = useRef(null);

    // Helpers
    const isObstacle = (x, y) => OBSTACLES.some(o => o.x === x && o.y === y);
    const isTrap = (x, y) => TRAPS.some(t => t.x === x && t.y === y);
    const isGoal = (x, y) => x === GOAL_POS.x && y === GOAL_POS.y;

    const resetEpisode = () => {
        setAgentPos(INITIAL_AGENT_POS);
        setEpisodeCount(c => c + 1);
        updateStats({ episodes: episodeCount + 1 });
        // Decrease epsilon over time (decay)
        if (agentRef.current.epsilon > 0.1) {
            agentRef.current.epsilon *= 0.995;
            setAgentState(prev => ({ ...prev, explorationRate: agentRef.current.epsilon }));
        }
    };

    const step = useCallback(() => {
        const agent = agentRef.current;
        const currentState = { x: agentPos.x, y: agentPos.y };

        // 1. Choose Action
        const action = agent.chooseAction(currentState);

        // 2. Apply Action
        let nextX = agentPos.x;
        let nextY = agentPos.y;

        if (action === 'UP') nextY = Math.max(0, nextY - 1);
        if (action === 'DOWN') nextY = Math.min(BOARD_SIZE - 1, nextY + 1);
        if (action === 'LEFT') nextX = Math.max(0, nextX - 1);
        if (action === 'RIGHT') nextX = Math.min(BOARD_SIZE - 1, nextX + 1);

        // Collision Check
        if (isObstacle(nextX, nextY)) {
            // Hit wall, stay put, penalty
            nextX = agentPos.x;
            nextY = agentPos.y;
            const reward = -5;
            agent.learn(currentState, action, reward, currentState);
            logAgentAction(action, reward);
            updateStats({ score: reward }); // Accumulate? we usually add to total
            return; // End step
        }

        const nextState = { x: nextX, y: nextY };
        let reward = -1; // Existing step penalty
        let done = false;

        if (isGoal(nextX, nextY)) {
            reward = 100;
            done = true;
        } else if (isTrap(nextX, nextY)) {
            reward = -50;
            done = true; // Or just penalty? Let's say traps reset
        }

        // 3. Learn
        agent.learn(currentState, action, reward, nextState);

        // 4. Update UI
        setAgentPos(nextState);
        logAgentAction(action, reward);
        updateStats(prev => ({
            score: prev.score + reward,
            steps: prev.steps + 1,
            totalReward: prev.totalReward + reward
        }));

        if (done) {
            addLearningData(episodeCount, reward); // Simplified, usually total reward per episode
            resetEpisode();
        }

    }, [agentPos, episodeCount, updateStats, addLearningData, logAgentAction]);

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(step, speed);
        } else {
            clearInterval(timerRef.current);
        }
        return () => clearInterval(timerRef.current);
    }, [isRunning, speed, step]);

    // Grid Renderer
    const renderGrid = () => {
        const cells = [];
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let x = 0; x < BOARD_SIZE; x++) {
                const isAgent = agentPos.x === x && agentPos.y === y;
                const isWall = isObstacle(x, y);
                const isTarget = isGoal(x, y);
                const isBad = isTrap(x, y);

                cells.push(
                    <div key={`${x}-${y}`} className={clsx(
                        "transition-all duration-300",
                        isAgent ? "z-10" : "z-0"
                    )} style={{
                        width: '100%',
                        height: '100%',
                        background: isWall ? '#333' : 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        boxShadow: isTarget ? 'inset 0 0 20px rgba(0,255,100,0.2)' : 'none'
                    }}>
                        {isTarget && <div className="animate-pulse-glow" style={{ width: '60%', height: '60%', background: 'var(--neon-green)', borderRadius: '50%' }}></div>}
                        {isBad && <div style={{ width: '60%', height: '60%', background: 'var(--neon-red)', transform: 'rotate(45deg)' }}></div>}
                        {isAgent && (
                            <div className="animate-float" style={{
                                width: '70%',
                                height: '70%',
                                background: 'var(--neon-blue)',
                                borderRadius: '50%',
                                boxShadow: '0 0 20px var(--neon-blue)',
                                position: 'absolute'
                            }} />
                        )}
                        {/* Q Value Overlay (Optional, could be complex to render all) */}
                    </div>
                );
            }
        }
        return cells;
    };

    return (
        <div className="game-container" style={{ padding: '1rem', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '600px', marginBottom: '1rem' }}>
                <h2 className="neon-text-blue">Maze Navigation</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => setIsRunning(!isRunning)} className="panel" style={{ padding: '8px 16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {isRunning ? <Pause size={16} /> : <Play size={16} />}
                        {isRunning ? 'PAUSE' : 'START AI'}
                    </button>
                    <button onClick={() => { setIsRunning(false); agentRef.current.reset(); resetEpisode(); }} className="panel" style={{ padding: '8px' }}>
                        <RefreshCw size={16} />
                    </button>
                    <input
                        type="range"
                        min="10"
                        max="500"
                        value={600 - speed}
                        onChange={(e) => setSpeed(600 - Number(e.target.value))}
                        style={{ width: '100px' }}
                    />
                </div>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)`,
                gap: '2px',
                width: '100%',
                maxWidth: '500px',
                aspectRatio: '1/1',
                padding: '10px',
                background: 'rgba(0,0,0,0.5)',
                borderRadius: '12px',
                border: 'var(--glass-border)'
            }}>
                {renderGrid()}
            </div>

            <div style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
                Map Legend: <span style={{ color: 'var(--neon-green)' }}>Goal</span> | <span style={{ color: 'var(--neon-red)' }}>Trap</span> | <span style={{ color: 'var(--neon-blue)' }}>Agent</span> | <span style={{ color: '#999' }}>Wall</span>
            </div>
        </div>
    );
};

export default MazeWorld;
