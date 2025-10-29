import React from 'react';
import { motion } from 'framer-motion';

interface GameUIProps {
  score: number;
  lives: number;
  onPause: () => void;
}

export const GameUI: React.FC<GameUIProps> = ({ score, lives, onPause }) => {
  return (
    <div style={{
      position: 'absolute',
      top: '1rem',
      left: '1rem',
      right: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      pointerEvents: 'none'
    }}>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="game-card"
        style={{ 
          padding: '1rem', 
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '1.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🪙</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#374151' }}>{score}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>❤️</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#374151' }}>{lives}</span>
        </div>
      </motion.div>

      <motion.button
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onPause}
        className="game-button"
        style={{ pointerEvents: 'auto' }}
      >
        ⏸️ Pause
      </motion.button>
    </div>
  );
};