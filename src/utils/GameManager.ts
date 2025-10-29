import Phaser from 'phaser';
import { MainScene } from '../scenes/MainScene';
import { GAME_CONFIG } from '../types/game';

export interface GameManagerCallbacks {
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onGameOver: () => void;
  onPause: () => void;
}

export class GameManager {
  private game: Phaser.Game | null = null;
  private callbacks: GameManagerCallbacks;

  constructor(container: HTMLElement, callbacks: GameManagerCallbacks) {
    this.callbacks = callbacks;
    this.initializeGame(container);
  }

  private initializeGame(container: HTMLElement) {
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: GAME_CONFIG.WIDTH,
      height: GAME_CONFIG.HEIGHT,
      parent: container,
      backgroundColor: '#87CEEB',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { y: GAME_CONFIG.GRAVITY },
          debug: false,
        },
      },
      scene: [MainScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    };

    this.game = new Phaser.Game(config);
    
    // Pass callbacks to the scene
    const scene = this.game.scene.getScene('MainScene') as MainScene;
    if (scene) {
      scene.setCallbacks(this.callbacks);
    }
  }

  public pause() {
    if (this.game) {
      this.game.scene.pause('MainScene');
    }
  }

  public resume() {
    if (this.game) {
      this.game.scene.resume('MainScene');
    }
  }

  public destroy() {
    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
  }
}