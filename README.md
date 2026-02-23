# Kōnane - Hawaiian Strategy Game

A mobile implementation of the ancient Hawaiian board game Kōnane built with React Native and Expo.

## 🎮 What's Built

### Core Features ✅
- **Complete game logic** - Full Kōnane rules implementation
- **AI opponents** - 4 difficulty levels (Random, Easy, Medium, Hard)
- **Multiple board sizes** - 6×6, 8×8, 10×10, 12×12
- **Local multiplayer** - Two players on same device
- **Interactive tutorial** - Learn the rules step by step
- **Hawaiian-inspired UI** - Ocean blue, coral, and golden sand theme

### Game Mechanics ✅
- Proper alternating checkerboard setup
- Initial piece removal (center/corner for Black, adjacent for White)
- Orthogonal capture-only movement
- Multi-capture chains in same direction
- Win condition detection (no valid moves = loss)
- Complete move validation

### AI Features ✅
- **Random AI** - Makes random valid moves
- **Easy AI** - Prefers multiple captures
- **Medium AI** - Strategic move evaluation
- **Hard AI** - Minimax algorithm with alpha-beta pruning

### Screens ✅
- **Home Screen** - Game setup and options
- **Game Screen** - Interactive board with move hints
- **Tutorial Screen** - Step-by-step learning guide

## 🚀 Running the App

### Prerequisites
- Node.js installed
- Expo CLI: `npm install -g @expo/cli`
- Expo Go app on your mobile device

### Quick Start
```bash
cd konane-app
npm install
npm start
```

Then scan the QR code with your phone's camera (iOS) or Expo Go app (Android).

### Development Commands
```bash
npm run ios       # iOS simulator
npm run android   # Android emulator
npm run web       # Web browser
```

## 📁 Project Structure
```
src/
├── components/
│   └── GameBoard.js          # Interactive game board UI
├── screens/
│   ├── HomeScreen.js         # Game setup and main menu
│   ├── GameScreen.js         # Main gameplay screen
│   └── TutorialScreen.js     # Interactive tutorial
├── services/
│   ├── gameLogic.js          # Core Kōnane game rules
│   └── aiPlayer.js           # AI opponent implementations
└── constants/
    └── colors.js             # Hawaiian color theme
```

## 🎯 Next Steps for Enhancement

### Phase 2 Features
- [ ] Online multiplayer with matchmaking
- [ ] Game replay and analysis
- [ ] Achievement system
- [ ] Multiple board themes (traditional stone, modern, etc.)
- [ ] Sound effects and animations
- [ ] Game statistics tracking

### Phase 3 Features  
- [ ] Cultural content (Hawaiian history, traditional playing)
- [ ] Tournament mode
- [ ] Puzzle challenges
- [ ] Social features (sharing games, leaderboards)

## 🏝️ Cultural Context

Kōnane is an ancient Hawaiian strategy game that was played by Polynesian royalty. The game was traditionally played on carved stone boards using black lava rocks and white coral pieces. This digital version preserves the authentic rules while making the game accessible to modern players.

## 🛠️ Technical Details

- **Framework**: React Native with Expo
- **Navigation**: React Navigation 6
- **Game Logic**: Pure JavaScript implementation
- **AI Algorithm**: Minimax with alpha-beta pruning
- **Styling**: Hawaiian-inspired color palette
- **Performance**: Optimized for 60fps on mobile devices

## 📱 Compatibility

- iOS 13.0+
- Android 10+ (API level 29)
- Web browsers (responsive design)
- Tablet support included

---

Built with ❤️ in Hawaii 🌺