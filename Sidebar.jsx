import React from 'react';
import { useGame } from '../../contexts/GameContext';
import { Map, Grid3X3, BarChart3, Activity } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
    const { activeWorld, switchWorld } = useGame();

    const menuItems = [
        { id: 'maze', label: 'Maze World', icon: Map, color: 'text-neon-blue' },
        { id: 'puzzle', label: 'Puzzle World', icon: Grid3X3, color: 'text-neon-purple' },
        { id: 'resource', label: 'Resource World', icon: Activity, color: 'text-neon-green' }, // using custom class later
    ];

    return (
        <div className="panel" style={{
            width: '260px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            padding: '1.5rem',
            borderRight: '1px solid rgba(255,255,255,0.1)'
        }}>
            <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: 32, height: 32, background: 'var(--neon-blue)', borderRadius: '50%', boxShadow: '0 0 10px var(--neon-blue)' }} />
                <h1 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>AILA <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>v1.0</span></h1>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <p style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-dim)', letterSpacing: '1px' }}>Environments</p>

                {menuItems.map((item) => {
                    const isActive = activeWorld === item.id;
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            onClick={() => switchWorld(item.id)}
                            className={clsx(
                                "transition-all",
                                isActive ? "neon-border" : ""
                            )}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '12px',
                                borderRadius: '8px',
                                background: isActive ? 'rgba(255,255,255,0.05)' : 'transparent',
                                color: isActive ? '#fff' : 'var(--text-dim)',
                                textAlign: 'left'
                            }}
                        >
                            <Icon size={20} className={isActive ? item.color.replace('text-', 'neon-text-') : ''} />
                            <span style={{ fontWeight: isActive ? '600' : '400' }}>{item.label}</span>
                        </button>
                    );
                })}
            </div>

            <div style={{ marginTop: 'auto' }}>
                <div className="panel" style={{ padding: '1rem', background: 'rgba(0,0,0,0.3)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Status</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                        <span style={{ width: 8, height: 8, background: '#0aff0a', borderRadius: '50%', boxShadow: '0 0 5px #0aff0a' }}></span>
                        <span style={{ fontSize: '0.9rem' }}>Online Mode</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
