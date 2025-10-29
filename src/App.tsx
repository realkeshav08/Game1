import React, { useState, useEffect, useRef, useCallback } from 'react';
import './index.css';

// Game configuration
const GAME_CONFIG = {
  WIDTH: 800,
  HEIGHT: 600,
  GRAVITY: 500,
  PLAYER_SPEED: 200,
  JUMP_FORCE: -400,
  COIN_VALUE: 10,
  ENEMY_SPEED: 100,
  TOTAL_COINS: 8,
  WIN_THRESHOLD: 5, // Need at least 5 coins to win
  TIME_LIMIT: 60, // 1 minute in seconds
};

type GameState = 'menu' | 'playing' | 'paused' | 'gameOver' | 'victory';

// Simple Phaser Game Component
const PhaserGame: React.FC<{
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onTimeUpdate: (time: number) => void;
  onGameOver: () => void;
  onVictory: () => void;
}> = ({ onScoreUpdate, onLivesUpdate, onTimeUpdate, onGameOver, onVictory }) => {
  const gameRef = useRef<HTMLDivElement>(null);
  const phaserGameRef = useRef<any>(null);

  useEffect(() => {
    if (!gameRef.current) return;

    // Import Phaser dynamically to avoid SSR issues
    import('phaser').then((Phaser) => {
      const config = {
        type: Phaser.AUTO,
        width: GAME_CONFIG.WIDTH,
        height: GAME_CONFIG.HEIGHT,
        parent: gameRef.current,
        backgroundColor: '#87CEEB',
        physics: {
          default: 'arcade',
          arcade: {
            gravity: { y: GAME_CONFIG.GRAVITY },
            debug: false,
          },
        },
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
          width: GAME_CONFIG.WIDTH,
          height: GAME_CONFIG.HEIGHT,
        },
        scene: {
          preload: function() {
            // Create simple colored rectangles as textures
            this.load.image('player', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            this.load.image('ground', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            this.load.image('platform', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            this.load.image('coin', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            this.load.image('enemy', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            this.load.image('wall', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
            this.load.image('flag', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
          },
          create: function() {
            // Create colored sprites using graphics
            const playerGraphics = this.add.graphics();
            playerGraphics.fillStyle(0xFF6B6B);
            playerGraphics.fillRect(0, 0, 32, 32);
            playerGraphics.generateTexture('playerSprite', 32, 32);
            playerGraphics.destroy();

            const groundGraphics = this.add.graphics();
            groundGraphics.fillStyle(0x8B4513);
            groundGraphics.fillRect(0, 0, 400, 50);
            groundGraphics.generateTexture('groundSprite', 400, 50);
            groundGraphics.destroy();

            const platformGraphics = this.add.graphics();
            platformGraphics.fillStyle(0x8B4513);
            platformGraphics.fillRect(0, 0, 200, 20);
            platformGraphics.generateTexture('platformSprite', 200, 20);
            platformGraphics.destroy();

            const coinGraphics = this.add.graphics();
            coinGraphics.fillStyle(0xFFD700);
            coinGraphics.fillCircle(16, 16, 16);
            coinGraphics.generateTexture('coinSprite', 32, 32);
            coinGraphics.destroy();

            const enemyGraphics = this.add.graphics();
            enemyGraphics.fillStyle(0x8B0000);
            enemyGraphics.fillRect(0, 0, 32, 32);
            enemyGraphics.generateTexture('enemySprite', 32, 32);
            enemyGraphics.destroy();

            const wallGraphics = this.add.graphics();
            wallGraphics.fillStyle(0x696969);
            wallGraphics.fillRect(0, 0, 40, 200);
            wallGraphics.generateTexture('wallSprite', 40, 200);
            wallGraphics.destroy();

            // Create Indian flag (Tricolor)
            const indianFlagGraphics = this.add.graphics();
            // Saffron (top)
            indianFlagGraphics.fillStyle(0xFF9933);
            indianFlagGraphics.fillRect(0, 0, 30, 8);
            // White (middle)
            indianFlagGraphics.fillStyle(0xFFFFFF);
            indianFlagGraphics.fillRect(0, 8, 30, 8);
            // Green (bottom)
            indianFlagGraphics.fillStyle(0x138808);
            indianFlagGraphics.fillRect(0, 16, 30, 8);
            // Flag pole
            indianFlagGraphics.fillStyle(0x8B4513);
            indianFlagGraphics.fillRect(15, 24, 4, 60);
            indianFlagGraphics.generateTexture('indianFlagSprite', 30, 84);
            indianFlagGraphics.destroy();

            // Create platforms
            this.platforms = this.physics.add.staticGroup();
            this.platforms.create(400, 568, 'groundSprite').setScale(2).refreshBody();
            
            // Add platforms for navigation
            this.platforms.create(200, 450, 'platformSprite'); // Left platform
            this.platforms.create(400, 350, 'platformSprite'); // Middle platform
            this.platforms.create(600, 250, 'platformSprite'); // Right platform

            // Create the victory wall
            this.victoryWall = this.physics.add.staticGroup();
            this.victoryWall.create(780, 400, 'wallSprite');

            // Create player
            this.player = this.physics.add.sprite(100, 450, 'playerSprite');
            this.player.setBounce(0.2);
            this.player.setCollideWorldBounds(true);

            // Create coins on platforms - 8 COINS TOTAL
            this.coins = this.physics.add.group();
            
            // Coins on ground platform (3 coins)
            this.coins.create(150, 520, 'coinSprite');
            this.coins.create(250, 520, 'coinSprite');
            this.coins.create(350, 520, 'coinSprite');
            
            // Coins on left platform (2 coins)
            this.coins.create(180, 420, 'coinSprite');
            this.coins.create(220, 420, 'coinSprite');
            
            // Coins on middle platform (2 coins)
            this.coins.create(380, 320, 'coinSprite');
            this.coins.create(420, 320, 'coinSprite');
            
            // Coins on right platform (1 coin)
            this.coins.create(600, 220, 'coinSprite');

            this.coins.children.entries.forEach((child: any) => {
              child.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
            });

            // Create enemies
            this.enemies = this.physics.add.group();
            const enemy = this.enemies.create(400, 450, 'enemySprite');
            enemy.setBounce(0.2);
            enemy.setCollideWorldBounds(true);
            enemy.setVelocityX(Phaser.Math.Between(-GAME_CONFIG.ENEMY_SPEED, GAME_CONFIG.ENEMY_SPEED));

            // Collisions
            this.physics.add.collider(this.player, this.platforms);
            this.physics.add.collider(this.enemies, this.platforms);
            this.physics.add.collider(this.coins, this.platforms);

            // Collect coins
            this.physics.add.overlap(this.player, this.coins, (player: any, coin: any) => {
              coin.disableBody(true, true);
              this.score += GAME_CONFIG.COIN_VALUE;
              onScoreUpdate(this.score);
              
              // Check if enough coins collected to break the wall
              if (this.score >= GAME_CONFIG.WIN_THRESHOLD * GAME_CONFIG.COIN_VALUE && this.victoryWall.children.size > 0) {
                // Break the wall by creating a hole
                this.victoryWall.children.entries.forEach((wall: any) => {
                  wall.destroy();
                });
                
                // Create Indian victory flag
                this.victoryFlag = this.add.sprite(780, 350, 'indianFlagSprite');
                
                // Add victory platform behind the wall
                this.victoryPlatform = this.physics.add.staticGroup();
                this.victoryPlatform.create(780, 500, 'platformSprite').setScale(0.5).refreshBody();
                
                // Add victory zone
                this.victoryZone = this.physics.add.staticGroup();
                this.victoryZone.create(780, 480, 'groundSprite').setScale(0.3, 0.1).refreshBody();
                
                // Check for victory
                this.physics.add.overlap(this.player, this.victoryZone, () => {
                  onVictory();
                }, undefined, this);
              }
            }, undefined, this);

            // Enemy collision
            this.physics.add.collider(this.player, this.enemies, (player: any, enemy: any) => {
              this.lives--;
              onLivesUpdate(this.lives);
              
              if (this.lives <= 0) {
                onGameOver();
              } else {
                this.player.setPosition(100, 450);
              }
            }, undefined, this);

            // Input
            this.cursors = this.input.keyboard.createCursorKeys();

            // Mobile controls
            const leftButton = this.add.rectangle(100, 500, 80, 80, 0x000000, 0.3)
              .setInteractive()
              .on('pointerdown', () => {
                this.player.setVelocityX(-GAME_CONFIG.PLAYER_SPEED);
              })
              .on('pointerup', () => {
                this.player.setVelocityX(0);
              });

            const rightButton = this.add.rectangle(200, 500, 80, 80, 0x000000, 0.3)
              .setInteractive()
              .on('pointerdown', () => {
                this.player.setVelocityX(GAME_CONFIG.PLAYER_SPEED);
              })
              .on('pointerup', () => {
                this.player.setVelocityX(0);
              });

            const jumpButton = this.add.rectangle(700, 500, 80, 80, 0x000000, 0.3)
              .setInteractive()
              .on('pointerdown', () => {
                if (this.player.body.touching.down) {
                  this.player.setVelocityY(GAME_CONFIG.JUMP_FORCE);
                }
              });

            this.add.text(100, 500, '←', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
            this.add.text(200, 500, '→', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
            this.add.text(700, 500, '↑', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);

            // Initialize game state
            this.score = 0;
            this.lives = 3;
            this.timeLeft = GAME_CONFIG.TIME_LIMIT;
            this.victoryFlag = null;
            this.victoryZone = null;
            this.victoryPlatform = null;
            
            // Start timer
            this.timer = this.time.addEvent({
              delay: 1000,
              callback: () => {
                this.timeLeft--;
                onTimeUpdate(this.timeLeft);
                if (this.timeLeft <= 0) {
                  onGameOver();
                }
              },
              loop: true
            });
          },
          update: function() {
            if (this.cursors.left.isDown) {
              this.player.setVelocityX(-GAME_CONFIG.PLAYER_SPEED);
            } else if (this.cursors.right.isDown) {
              this.player.setVelocityX(GAME_CONFIG.PLAYER_SPEED);
            } else {
              this.player.setVelocityX(0);
            }

            if (this.cursors.up.isDown && this.player.body.touching.down) {
              this.player.setVelocityY(GAME_CONFIG.JUMP_FORCE);
            }

            this.enemies.children.entries.forEach((enemy: any) => {
              if (enemy.body.touching.left || enemy.body.touching.right) {
                enemy.setVelocityX(-enemy.body.velocity.x);
              }
            });
          }
        }
      };

      phaserGameRef.current = new Phaser.Game(config);
    });

    return () => {
      if (phaserGameRef.current) {
        phaserGameRef.current.destroy(true);
        phaserGameRef.current = null;
      }
    };
  }, [onScoreUpdate, onLivesUpdate, onTimeUpdate, onGameOver, onVictory]);

  return (
    <div 
      ref={gameRef} 
      style={{ 
        width: '100%', 
        height: '100%', 
        position: 'relative',
        overflow: 'hidden'
      }} 
    />
  );
};

// Main Menu Component
const MainMenu: React.FC<{ onStartGame: () => void }> = ({ onStartGame }) => {
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ 
          fontSize: '4rem', 
          fontWeight: 'bold', 
          color: 'white', 
          marginBottom: '1rem',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          Super <span style={{ color: '#0EA5E9' }}>Box Run</span>
        </h1>
        <p style={{ 
          fontSize: '1.25rem', 
          color: 'rgba(255, 255, 255, 0.9)', 
          marginBottom: '2rem' 
        }}>
          Collect coins to break the wall and reach the Indian flag!
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <button 
          onClick={onStartGame}
          style={{
            background: '#0EA5E9',
            color: 'white',
            padding: '1rem 2rem',
            fontSize: '1.125rem',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            transition: 'all 0.2s',
            width: '256px',
            margin: '0 auto',
            display: 'block'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = '#0284C7';
            e.currentTarget.style.transform = 'scale(1.05)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = '#0EA5E9';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          🎮 Start Game
        </button>

        <div style={{ 
          marginTop: '3rem', 
          color: 'rgba(255, 255, 255, 0.8)',
          background: 'rgba(255, 255, 255, 0.1)',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          backdropFilter: 'blur(10px)',
          maxWidth: '600px',
          margin: '3rem auto 0'
        }}>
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>🧱</span>
              <span>Break the wall</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>🇮🇳</span>
              <span>Reach Indian flag</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>⏰</span>
              <span>Beat the timer</span>
            </div>
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#FFD700' }}>
            <strong>Goal:</strong> Collect at least {GAME_CONFIG.WIN_THRESHOLD} coins in {GAME_CONFIG.TIME_LIMIT} seconds to break the wall and reach the Indian flag!
          </div>
        </div>
      </div>
    </div>
  );
};

// Game UI Component
const GameUI: React.FC<{
  score: number;
  lives: number;
  timeLeft: number;
  onPause: () => void;
}> = ({ score, lives, timeLeft, onPause }) => {
  const coinsCollected = Math.floor(score / GAME_CONFIG.COIN_VALUE);
  const coinsNeeded = GAME_CONFIG.WIN_THRESHOLD - coinsCollected;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeColor = timeLeft <= 15 ? '#DC2626' : timeLeft <= 30 ? '#D97706' : '#374151';

  return (
    <div style={{
      position: 'absolute',
      top: '1rem',
      left: '1rem',
      right: '1rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      pointerEvents: 'none',
      zIndex: 1000
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '1rem',
        pointerEvents: 'auto',
        display: 'flex',
        alignItems: 'center',
        gap: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🪙</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#374151' }}>{coinsCollected}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>❤️</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#374151' }}>{lives}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>⏰</span>
          <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: timeColor }}>
            {minutes}:{seconds.toString().padStart(2, '0')}
          </span>
        </div>
        {coinsNeeded > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#DC2626' }}>
            <span style={{ fontSize: '1.5rem' }}>🧱</span>
            <span style={{ fontSize: '1rem', fontWeight: 'bold' }}>{coinsNeeded} more</span>
          </div>
        )}
      </div>

      <button
        onClick={onPause}
        style={{
          background: '#0EA5E9',
          color: 'white',
          padding: '0.75rem 1.5rem',
          border: 'none',
          borderRadius: '0.5rem',
          fontWeight: 'bold',
          cursor: 'pointer',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          transition: 'all 0.2s',
          pointerEvents: 'auto'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.background = '#0284C7';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = '#0EA5E9';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        ⏸️ Pause
      </button>
    </div>
  );
};

// Victory Screen Component
const VictoryScreen: React.FC<{
  score: number;
  timeLeft: number;
  onRestart: () => void;
  onMainMenu: () => void;
}> = ({ score, timeLeft, onRestart, onMainMenu }) => {
  const coinsCollected = Math.floor(score / GAME_CONFIG.COIN_VALUE);
  const timeUsed = GAME_CONFIG.TIME_LIMIT - timeLeft;
  const minutes = Math.floor(timeUsed / 60);
  const seconds = timeUsed % 60;
  
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '2rem',
        maxWidth: '400px',
        margin: '0 auto'
      }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#10B981', marginBottom: '1rem' }}>🇮🇳 Victory! 🇮🇳</h2>
        <p style={{ fontSize: '1.25rem', color: '#6B7280', marginBottom: '1rem' }}>
          You reached the Indian flag!
        </p>
        <p style={{ fontSize: '1rem', color: '#6B7280', marginBottom: '0.5rem' }}>
          Coins Collected: <span style={{ fontWeight: 'bold', color: '#0EA5E9' }}>{coinsCollected}</span>
        </p>
        <p style={{ fontSize: '1rem', color: '#6B7280', marginBottom: '2rem' }}>
          Time Used: <span style={{ fontWeight: 'bold', color: '#10B981' }}>{minutes}:{seconds.toString().padStart(2, '0')}</span>
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            onClick={onRestart}
            style={{
              background: '#10B981',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#059669';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#10B981';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🔄 Play Again
          </button>
          
          <button
            onClick={onMainMenu}
            style={{
              background: '#6B7280',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#4B5563';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#6B7280';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};

// Pause Menu Component
const PauseMenu: React.FC<{
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}> = ({ onResume, onRestart, onMainMenu }) => {
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '2rem',
        maxWidth: '400px',
        margin: '0 auto'
      }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#374151', marginBottom: '2rem' }}>Game Paused</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            onClick={onResume}
            style={{
              background: '#0EA5E9',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#0284C7';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#0EA5E9';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            ▶️ Resume Game
          </button>
          
          <button
            onClick={onRestart}
            style={{
              background: '#D97706',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#B45309';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#D97706';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🔄 Restart Game
          </button>
          
          <button
            onClick={onMainMenu}
            style={{
              background: '#6B7280',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#4B5563';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#6B7280';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};

// Game Over Screen Component
const GameOverScreen: React.FC<{
  score: number;
  timeLeft: number;
  onRestart: () => void;
  onMainMenu: () => void;
}> = ({ score, timeLeft, onRestart, onMainMenu }) => {
  const coinsCollected = Math.floor(score / GAME_CONFIG.COIN_VALUE);
  const isTimeUp = timeLeft <= 0;
  
  return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '2rem',
        maxWidth: '400px',
        margin: '0 auto'
      }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#DC2626', marginBottom: '1rem' }}>
          {isTimeUp ? '⏰ Time Up!' : 'Game Over'}
        </h2>
        <p style={{ fontSize: '1.25rem', color: '#6B7280', marginBottom: '1rem' }}>
          Coins Collected: <span style={{ fontWeight: 'bold', color: '#0EA5E9' }}>{coinsCollected}</span>
        </p>
        <p style={{ fontSize: '1rem', color: '#6B7280', marginBottom: '2rem' }}>
          {isTimeUp 
            ? 'Time ran out! Try to be faster next time!'
            : `You need ${GAME_CONFIG.WIN_THRESHOLD} coins to break the wall!`
          }
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            onClick={onRestart}
            style={{
              background: '#0EA5E9',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#0284C7';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#0EA5E9';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🔄 Play Again
          </button>
          
          <button
            onClick={onMainMenu}
            style={{
              background: '#6B7280',
              color: 'white',
              padding: '1rem 2rem',
              fontSize: '1.125rem',
              fontWeight: 'bold',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              transition: 'all 0.2s',
              width: '100%'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#4B5563';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = '#6B7280';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(GAME_CONFIG.TIME_LIMIT);

  // Stable callbacks to avoid re-creating Phaser game due to prop identity changes
  const handleScoreUpdate = useCallback((nextScore: number) => {
    setScore(nextScore);
  }, []);
  const handleLivesUpdate = useCallback((nextLives: number) => {
    setLives(nextLives);
  }, []);
  const handleTimeUpdate = useCallback((nextTime: number) => {
    setTimeLeft(nextTime);
  }, []);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setLives(3);
    setTimeLeft(GAME_CONFIG.TIME_LIMIT);
  };

  const pauseGame = () => {
    setGameState('paused');
  };

  const resumeGame = () => {
    setGameState('playing');
  };

  const restartGame = () => {
    setGameState('playing');
    setScore(0);
    setLives(3);
    setTimeLeft(GAME_CONFIG.TIME_LIMIT);
  };

  const returnToMenu = () => {
    setGameState('menu');
  };

  const handleGameOver = useCallback(() => {
    setGameState('gameOver');
  }, []);

  const handleVictory = useCallback(() => {
    setGameState('victory');
  }, []);

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      background: 'linear-gradient(135deg, #87CEEB, #60A5FA)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      fontFamily: 'Arial, sans-serif',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {gameState === 'menu' && (
        <MainMenu onStartGame={startGame} />
      )}

      {gameState === 'playing' && (
        <div style={{ 
          position: 'relative', 
          width: '100vw', 
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            width: '800px',
            height: '600px',
            position: 'relative',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '0.5rem',
            overflow: 'hidden'
          }}>
            <PhaserGame
              onScoreUpdate={handleScoreUpdate}
              onLivesUpdate={handleLivesUpdate}
              onTimeUpdate={handleTimeUpdate}
              onGameOver={handleGameOver}
              onVictory={handleVictory}
            />
            <GameUI
              score={score}
              lives={lives}
              timeLeft={timeLeft}
              onPause={pauseGame}
            />
          </div>
        </div>
      )}

      {gameState === 'paused' && (
        <PauseMenu
          onResume={resumeGame}
          onRestart={restartGame}
          onMainMenu={returnToMenu}
        />
      )}

      {gameState === 'victory' && (
        <VictoryScreen
          score={score}
          timeLeft={timeLeft}
          onRestart={restartGame}
          onMainMenu={returnToMenu}
        />
      )}

      {gameState === 'gameOver' && (
        <GameOverScreen
          score={score}
          timeLeft={timeLeft}
          onRestart={restartGame}
          onMainMenu={returnToMenu}
        />
      )}
    </div>
  );
}

export default App;