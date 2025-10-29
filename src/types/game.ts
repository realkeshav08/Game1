// Asset paths and configuration
export const ASSETS = {
  // Player sprites
  PLAYER_IDLE: '/assets/player-idle.png',
  PLAYER_RUN: '/assets/player-run.png',
  PLAYER_JUMP: '/assets/player-jump.png',
  
  // Environment
  GROUND: '/assets/ground.png',
  PLATFORM: '/assets/platform.png',
  BACKGROUND: '/assets/background.png',
  
  // Collectibles
  COIN: '/assets/coin.png',
  
  // Enemies
  ENEMY: '/assets/enemy.png',
  
  // UI
  UI_HEART: '/assets/heart.png',
  UI_COIN: '/assets/ui-coin.png',
} as const;

// Game configuration
export const GAME_CONFIG = {
  WIDTH: 800,
  HEIGHT: 600,
  GRAVITY: 500,
  PLAYER_SPEED: 200,
  JUMP_FORCE: -400,
  COIN_VALUE: 10,
  ENEMY_SPEED: 100,
} as const;

// Level configuration
export const LEVEL_CONFIG = {
  GROUND_HEIGHT: 50,
  PLATFORM_HEIGHT: 20,
  COIN_SIZE: 16,
  ENEMY_SIZE: 32,
  PLAYER_SIZE: 32,
} as const;