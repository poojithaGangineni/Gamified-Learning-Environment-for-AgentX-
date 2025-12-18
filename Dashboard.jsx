import React from 'react';
import { useGame } from '../../contexts/GameContext';
import { Trophy, Footprints, Zap, BrainCircuit } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ padding: '10px', background: `rgba(${color}, 0.1)`, borderRadius: '8px' }}>
            <Icon size={24} style={{ color: `rgb(${color})` }} />
        </div>
        <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>{label}</div>
            <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{value}</div>
        </div>
    </div>
);

const Dashboard = () => {
    const { stats, learningHistory, agentState } = useGame();

    return (
        <div className="panel" style={{
            width: '300px',
            height: '100%',
            borderLeft: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem',
            gap: '1.5rem'
        }}>
            <h2 style={{ fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <BrainCircuit size={20} className="neon-text-blue" />
                Agent Performance
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <StatCard icon={Trophy} label="Total Score" value={stats.score} color="255, 215, 0" />
                <StatCard icon={Footprints} label="Total Steps" value={stats.steps} color="0, 243, 255" />
                <StatCard icon={Zap} label="Episodes" value={stats.episodes} color="188, 19, 254" />
            </div>

            <div className="panel" style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-dim)' }}>Learning Progress</h3>

                {/* Simple CSS Chart */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: '4px', borderBottom: '1px solid #333', paddingBottom: '5px' }}>
                    {learningHistory.length === 0 && <div style={{ width: '100%', textAlign: 'center', color: '#555', fontSize: '0.8rem' }}>No Data Yet</div>}
                    {learningHistory.map((point, i) => {
                        // Normalize height. Max reward usually around 100? or 10.
                        const height = Math.min(Math.max(point.reward * 5, 5), 100);
                        return (
                            <div key={i} style={{
                                flex: 1,
                                height: `${height}%`,
                                background: 'var(--neon-blue)',
                                opacity: 0.7,
                                borderRadius: '2px 2px 0 0'
                            }} title={`Ep: ${point.episode} R: ${point.reward}`} />
                        )
                    })}
                </div>
            </div>

            <div className="panel" style={{ padding: '1rem' }}>
                <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-dim)' }}>Agent Status</h3>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.8rem' }}>State</span>
                    <span className={agentState.status === 'LEARNING' ? 'neon-text-purple' : 'text-dim'} style={{ fontWeight: 'bold' }}>
                        {agentState.status}
                    </span>
                </div>
                <div style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#666' }}>Epsilon (Exploration)</span>
                        <span>{agentState.explorationRate.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
