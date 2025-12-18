import React from 'react';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import { useGame } from '../../contexts/GameContext';
import MazeWorld from '../../games/MazeWorld';
import PuzzleWorld from '../../games/PuzzleWorld';
import ResourceWorld from '../../games/ResourceWorld';

const Layout = () => {
    const { activeWorld } = useGame();

    const renderWorld = () => {
        switch (activeWorld) {
            case 'maze': return <MazeWorld />;
            case 'puzzle': return <PuzzleWorld />;
            case 'resource': return <ResourceWorld />;
            default: return <MazeWorld />;
        }
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', background: 'var(--bg-dark)' }}>
            <Sidebar />

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                {/* Header / Top Bar Explaination */}
                <header style={{
                    padding: '1rem 2rem',
                    borderBottom: 'var(--glass-border)',
                    background: 'rgba(0,0,0,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <p style={{ fontSize: '0.9rem', color: 'var(--neon-blue)', textAlign: 'center', maxWidth: '800px', lineHeight: '1.4' }}>
                        “AgentX observes the environment, takes actions, receives rewards or penalties, and continuously improves its strategy using reinforcement learning.”
                    </p>
                </header>

                <div style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
                    <div className="page-transition-enter-active" key={activeWorld} style={{ height: '100%' }}>
                        {renderWorld()}
                    </div>
                </div>
            </main>

            <Dashboard />
        </div>
    );
};

export default Layout;
