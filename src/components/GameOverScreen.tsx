import React from 'react';
import { motion } from 'framer-motion';

interface GameOverScreenProps {
  score: number;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, onRestart, onMainMenu }) => {
  return (
    <div style={{ textAlign: 'center' }}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="game-card"
        style={{ padding: '2rem', maxWidth: '400px', margin: '0 auto' }}
      >
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#DC2626', marginBottom: '1rem' }}>Game Over</h2>
          <p style={{ fontSize: '1.25rem', color: '#6B7280', marginBottom: '2rem' }}>
            Final Score: <span style={{ fontWeight: 'bold', color: '#0EA5E9' }}>{score}</span>
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRestart}
            className="game-button"
            style={{ width: '100%' }}
          >
            🔄 Play Again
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
        </motion.div>
      </motion.div>
    </div>
  );
};