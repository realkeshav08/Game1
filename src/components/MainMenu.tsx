import React from 'react';
import { motion } from 'framer-motion';

interface MainMenuProps {
  onStartGame: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({ onStartGame }) => {
  return (
    <div style={{ textAlign: 'center' }}>
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ marginBottom: '2rem' }}
      >
        <h1 style={{ 
          fontSize: '4rem', 
          fontWeight: 'bold', 
          color: 'white', 
          marginBottom: '1rem',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          Vibe<span style={{ color: '#0EA5E9' }}>Jump</span>
        </h1>
        <p style={{ 
          fontSize: '1.25rem', 
          color: 'rgba(255, 255, 255, 0.9)', 
          marginBottom: '2rem' 
        }}>
          A Mario-style platformer adventure
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onStartGame}
          className="game-button"
          style={{ 
            fontSize: '1.125rem', 
            padding: '1rem 2rem', 
            width: '256px', 
            margin: '0 auto',
            display: 'block'
          }}
        >
          🎮 Start Game
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          style={{ 
            marginTop: '3rem', 
            color: 'rgba(255, 255, 255, 0.8)',
            background: 'rgba(255, 255, 255, 0.1)',
            padding: '1.5rem',
            borderRadius: '0.75rem',
            backdropFilter: 'blur(10px)',
            maxWidth: '600px',
            margin: '3rem auto 0'
          }}
        >
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1rem' }}>How to Play:</h3>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '1rem', 
            fontSize: '0.875rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>⬅️➡️</span>
              <span>Move left/right</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>⬆️</span>
              <span>Jump</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>🪙</span>
              <span>Collect coins</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>👹</span>
              <span>Avoid enemies</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};