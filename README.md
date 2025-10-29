# VibeJump 🎮

A modern Mario-style platformer game built with React, Phaser 3, TypeScript, Tailwind CSS, and Framer Motion.

## Features

- 🎯 **Smooth Physics**: Realistic jumping and movement mechanics
- 🪙 **Coin Collection**: Collect coins to increase your score
- 👹 **Enemy Avoidance**: Dodge enemies to stay alive
- 📱 **Mobile Support**: Touch controls for mobile devices
- 🎨 **Beautiful UI**: Modern, animated interface with smooth transitions
- ♿ **Accessible**: Keyboard and touch controls with clear visual feedback

## Tech Stack

- **React 18** - Modern UI framework
- **Phaser 3** - Game engine for smooth 2D gameplay
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vibe-jump
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

## How to Play

- **Arrow Keys** or **WASD**: Move left/right
- **Space** or **Up Arrow**: Jump
- **Touch Controls**: Use the on-screen buttons on mobile
- **Goal**: Collect all coins while avoiding enemies
- **Lives**: You have 3 lives - avoid enemies to stay alive!

## Project Structure

```
src/
├── components/          # React UI components
│   ├── MainMenu.tsx     # Main menu screen
│   ├── GameUI.tsx       # In-game UI overlay
│   ├── PauseMenu.tsx    # Pause screen
│   └── GameOverScreen.tsx # Game over screen
├── scenes/              # Phaser game scenes
│   └── MainScene.ts     # Main game scene
├── utils/               # Utility functions
│   └── GameManager.ts   # Game state management
├── types/               # TypeScript type definitions
│   └── game.ts          # Game configuration and types
├── hooks/               # Custom React hooks
└── assets/              # Game assets (placeholder)
```

## Game Mechanics

### Player Movement
- Smooth left/right movement with acceleration
- Realistic jumping physics with gravity
- Collision detection with platforms and enemies

### Collectibles
- Golden coins scattered throughout the level
- Score increases by 10 points per coin
- Coins respawn when all are collected

### Enemies
- Red enemies that patrol platforms
- Collision with enemies reduces lives
- Enemies reverse direction when hitting walls

### Level Design
- Multiple platforms at different heights
- Ground platform for safe landing
- Strategic coin placement for exploration

## Development

### Adding New Levels

1. Create a new scene in `src/scenes/`
2. Extend the base scene class
3. Add level-specific platforms, coins, and enemies
4. Register the scene in `GameManager.ts`

### Adding New Assets

1. Place assets in `public/assets/`
2. Update `src/types/game.ts` with asset paths
3. Load assets in the scene's `preload()` method

### Customizing Gameplay

- Modify `GAME_CONFIG` in `src/types/game.ts` for game parameters
- Adjust physics settings in `MainScene.ts`
- Update UI components for new features

## Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use this project as a starting point for your own games!

## Next Steps for Enhancement

- [ ] Add multiple levels with increasing difficulty
- [ ] Implement power-ups (speed boost, double jump, etc.)
- [ ] Add sound effects and background music
- [ ] Create animated sprites instead of colored rectangles
- [ ] Add particle effects for coin collection
- [ ] Implement high score system with localStorage
- [ ] Add more enemy types with different behaviors
- [ ] Create level editor for custom levels
- [ ] Add multiplayer support
- [ ] Implement achievements system
