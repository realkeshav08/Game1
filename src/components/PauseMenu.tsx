import React from 'react';
import { motion } from 'framer-motion';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({ onResume, onRestart, onMainMenu }) => {
  return (
    <div style={{ textAlign: 'center' }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="game-card"
        style={{ padding: '2rem', maxWidth: '400px', margin: '0 auto' }}
      >
        <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#374151', marginBottom: '2rem' }}>Game Paused</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onResume}
            className="game-button"
            style={{ width: '100%' }}
          >
            ▶️ Resume Game
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRestart}
            className="game-button"
            style={{ width: '100%', background: '#D97706', color: 'white' }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#B45309';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#D97706';
            }}
          >
            🔄 Restart Game
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onMainMenu}
            className="game-button"
            style={{ width: '100%', background: '#6B7280', color: 'white' }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#4B5563';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#6B7280';
            }}
          >
            🏠 Main Menu
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};