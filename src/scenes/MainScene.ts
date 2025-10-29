import Phaser from 'phaser';
import { GAME_CONFIG, LEVEL_CONFIG } from '../types/game';
import { GameManagerCallbacks } from '../utils/GameManager';

export class MainScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private coins!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private score: number = 0;
  private lives: number = 3;
  private callbacks: GameManagerCallbacks | null = null;
  private scoreText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'MainScene' });
  }

  preload() {
    // Create colored rectangles as placeholder sprites
    this.createPlaceholderSprites();
  }

  create() {
    // Create platforms
    this.platforms = this.physics.add.staticGroup();
    
    // Ground
    this.platforms.create(400, 568, 'ground').setScale(2).refreshBody();
    this.platforms.create(600, 400, 'platform');
    this.platforms.create(50, 250, 'platform');
    this.platforms.create(750, 220, 'platform');

    // Create player
    this.player = this.physics.add.sprite(100, 450, 'player');
    this.player.setBounce(0.2);
    this.player.setCollideWorldBounds(true);

    // Create coins
    this.coins = this.physics.add.group({
      key: 'coin',
      repeat: 11,
      setXY: { x: 12, y: 0, stepX: 70 }
    });

    this.coins.children.entries.forEach((child) => {
      const coin = child as Phaser.Physics.Arcade.Sprite;
      coin.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
    });

    // Create enemies
    this.enemies = this.physics.add.group();
    const enemy = this.enemies.create(400, 450, 'enemy');
    enemy.setBounce(0.2);
    enemy.setCollideWorldBounds(true);
    enemy.setVelocityX(Phaser.Math.Between(-GAME_CONFIG.ENEMY_SPEED, GAME_CONFIG.ENEMY_SPEED));

    // Collisions
    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.coins, this.platforms);

    // Collect coins
    this.physics.add.overlap(this.player, this.coins, this.collectCoin, undefined, this);

    // Enemy collision
    this.physics.add.collider(this.player, this.enemies, this.hitEnemy, undefined, this);

    // Input
    this.cursors = this.input.keyboard!.createCursorKeys();

    // Mobile controls
    this.setupMobileControls();

    // Score text
    this.scoreText = this.add.text(16, 16, 'Score: 0', {
      fontSize: '32px',
      color: '#000',
      fontFamily: 'Arial'
    }).setScrollFactor(0);

    // Lives text
    this.livesText = this.add.text(16, 50, 'Lives: 3', {
      fontSize: '32px',
      color: '#000',
      fontFamily: 'Arial'
    }).setScrollFactor(0);
  }

  update() {
    if (this.cursors.left.isDown) {
      this.player.setVelocityX(-GAME_CONFIG.PLAYER_SPEED);
    } else if (this.cursors.right.isDown) {
      this.player.setVelocityX(GAME_CONFIG.PLAYER_SPEED);
    } else {
      this.player.setVelocityX(0);
    }

    if (this.cursors.up.isDown && this.player.body!.touching.down) {
      this.player.setVelocityY(GAME_CONFIG.JUMP_FORCE);
    }

    // Reverse enemy direction when hitting walls
    this.enemies.children.entries.forEach((enemy) => {
      const enemySprite = enemy as Phaser.Physics.Arcade.Sprite;
      if (enemySprite.body!.touching.left || enemySprite.body!.touching.right) {
        enemySprite.setVelocityX(-enemySprite.body!.velocity.x);
      }
    });
  }

  private collectCoin(player: Phaser.GameObjects.GameObject, coin: Phaser.GameObjects.GameObject) {
    const coinSprite = coin as Phaser.Physics.Arcade.Sprite;
    coinSprite.disableBody(true, true);
    
    this.score += GAME_CONFIG.COIN_VALUE;
    this.scoreText.setText(`Score: ${this.score}`);
    this.callbacks?.onScoreUpdate(this.score);
    
    // Check if all coins collected
    if (this.coins.countActive(true) === 0) {
      this.coins.children.entries.forEach((child) => {
        const coin = child as Phaser.Physics.Arcade.Sprite;
        coin.enableBody(true, coin.x, 0, true, true);
      });
    }
  }

  private hitEnemy(player: Phaser.GameObjects.GameObject, enemy: Phaser.GameObjects.GameObject) {
    this.lives--;
    this.livesText.setText(`Lives: ${this.lives}`);
    this.callbacks?.onLivesUpdate(this.lives);
    
    if (this.lives <= 0) {
      this.callbacks?.onGameOver();
    } else {
      // Reset player position
      this.player.setPosition(100, 450);
    }
  }

  private setupMobileControls() {
    // Create virtual buttons for mobile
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
        if (this.player.body!.touching.down) {
          this.player.setVelocityY(GAME_CONFIG.JUMP_FORCE);
        }
      });

    // Add button labels
    this.add.text(100, 500, '←', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
    this.add.text(200, 500, '→', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
    this.add.text(700, 500, '↑', { fontSize: '24px', color: '#fff' }).setOrigin(0.5);
  }

  private createPlaceholderSprites() {
    // Create colored rectangles as placeholder sprites
    this.load.image('player', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
    this.load.image('ground', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
    this.load.image('platform', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
    this.load.image('coin', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');
    this.load.image('enemy', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==');

    // Create actual colored rectangles
    this.load.once('complete', () => {
      this.createColoredSprites();
    });
  }

  private createColoredSprites() {
    // Player sprite (red rectangle)
    const playerGraphics = this.add.graphics();
    playerGraphics.fillStyle(0xFF6B6B);
    playerGraphics.fillRect(0, 0, 32, 32);
    playerGraphics.generateTexture('player', 32, 32);
    playerGraphics.destroy();

    // Ground sprite (brown rectangle)
    const groundGraphics = this.add.graphics();
    groundGraphics.fillStyle(0x8B4513);
    groundGraphics.fillRect(0, 0, 400, 50);
    groundGraphics.generateTexture('ground', 400, 50);
    groundGraphics.destroy();

    // Platform sprite (brown rectangle)
    const platformGraphics = this.add.graphics();
    platformGraphics.fillStyle(0x8B4513);
    platformGraphics.fillRect(0, 0, 200, 20);
    platformGraphics.generateTexture('platform', 200, 20);
    platformGraphics.destroy();

    // Coin sprite (gold circle)
    const coinGraphics = this.add.graphics();
    coinGraphics.fillStyle(0xFFD700);
    coinGraphics.fillCircle(16, 16, 16);
    coinGraphics.generateTexture('coin', 32, 32);
    coinGraphics.destroy();

    // Enemy sprite (dark red rectangle)
    const enemyGraphics = this.add.graphics();
    enemyGraphics.fillStyle(0x8B0000);
    enemyGraphics.fillRect(0, 0, 32, 32);
    enemyGraphics.generateTexture('enemy', 32, 32);
    enemyGraphics.destroy();
  }

  public setCallbacks(callbacks: GameManagerCallbacks) {
    this.callbacks = callbacks;
  }
}