import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '../contexts/GameContext';
import { QLearningAgent } from '../ai/QLearningAgent';
import { Play, Pause, TrendingUp } from 'lucide-react';

const ACTIONS = ['HARVEST_A', 'HARVEST_B', 'CONVERT_A_TO_C', 'CONVERT_B_TO_C'];

const ResourceWorld = () => {
    const { updateStats, logAgentAction } = useGame();
    const [resources, setResources] = useState({ A: 0, B: 0, C: 0 });
    const [isRunning, setIsRunning] = useState(false);

    // State Quantization: "Low A", "High A", etc. to make Q-Table manageable
    // But for demo, we can just use simple logic or very coarse buckets.
    const agentRef = useRef(new QLearningAgent(ACTIONS));
    const timerRef = useRef(null);

    const getQuantizedState = (res) => {
        const qA = res.A > 5 ? 'High' : 'Low';
        const qB = res.B > 5 ? 'High' : 'Low';
        return `${qA}-${qB}`;
    };

    const step = useCallback(() => {
        const agent = agentRef.current;
        const state = getQuantizedState(resources);
        const action = agent.chooseAction(state);

        let nextRes = { ...resources };
        let reward = 0;

        // Mechanics: Goal is to maximize C logic.
        // A and B are raw materials. C is processed (High Value).
        if (action === 'HARVEST_A') nextRes.A += 2;
        if (action === 'HARVEST_B') nextRes.B += 2;
        if (action === 'CONVERT_A_TO_C') {
            if (nextRes.A >= 3) { nextRes.A -= 3; nextRes.C += 1; reward = 10; }
            else { reward = -5; } // Punishment for invalid action
        }
        if (action === 'CONVERT_B_TO_C') {
            if (nextRes.B >= 3) { nextRes.B -= 3; nextRes.C += 1; reward = 10; }
            else { reward = -5; }
        }

        // Logic: Agent learns to Harvest enough then Convert.

        const nextState = getQuantizedState(nextRes);
        agent.learn(state, action, reward, nextState);

        setResources(nextRes);
        logAgentAction(action, reward);
        updateStats(prev => ({
            score: prev.score + reward,
            totalReward: prev.totalReward + reward
        }));

    }, [resources, updateStats, logAgentAction]);

    useEffect(() => {
        if (isRunning) {
            timerRef.current = setInterval(step, 300);
        }
        return () => clearInterval(timerRef.current);
    }, [isRunning, step]);

    return (
        <div className="game-container" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '600px', marginBottom: '1rem' }}>
                <h2 className="neon-text-green">ROI Optimizer</h2>
                <button onClick={() => setIsRunning(!isRunning)} className="panel" style={{ padding: '8px 16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {isRunning ? <Pause size={16} /> : <Play size={16} />}
                </button>
            </div>

            <div style={{ display: 'flex', gap: '20px', width: '100%', maxWidth: '600px', marginTop: '20px' }}>
                {/* Visual Bars */}
                {Object.entries(resources).map(([key, val]) => (
                    <div key={key} className="panel" style={{ flex: 1, padding: '1rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                        <div style={{
                            position: 'absolute', bottom: 0, left: 0, right: 0,
                            height: `${Math.min(val * 5, 100)}%`,
                            background: key === 'C' ? 'var(--neon-green)' : (key === 'A' ? 'var(--neon-blue)' : 'var(--neon-purple)'),
                            opacity: 0.2,
                            transition: 'height 0.3s'
                        }} />
                        <h1 style={{ fontSize: '3rem', zIndex: 1, position: 'relative' }}>{val}</h1>
                        <p style={{ color: '#aaa', marginTop: '10px' }}>Resource {key}</p>
                    </div>
                ))}
            </div>

            <div className="panel" style={{ marginTop: '2rem', padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <TrendingUp className="neon-text-green" />
                <span>Strategy: Harvest A/B to accumulate raw materials, then Convert to C for profit.</span>
            </div>
        </div>
    );
};

export default ResourceWorld;
