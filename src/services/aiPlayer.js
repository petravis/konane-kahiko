/**
 * AI Player for Kōnane
 * Implements different difficulty levels
 */

import { PIECE_TYPES, GAME_PHASES } from './gameLogic';

export const AI_DIFFICULTY = {
  RANDOM: 'random',
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard'
};

export class KonaneAI {
  constructor(difficulty = AI_DIFFICULTY.EASY, player = PIECE_TYPES.WHITE) {
    this.difficulty = difficulty;
    this.player = player;
    this.opponent = player === PIECE_TYPES.BLACK ? PIECE_TYPES.WHITE : PIECE_TYPES.BLACK;
  }

  /**
   * Get AI's move for current game state
   */
  getMove(game) {
    const gameState = game.getGameState();
    console.log(`AI getMove called: phase=${gameState.gamePhase}, currentPlayer=${gameState.currentPlayer}, aiPlayer=${this.player}`);
    
    // Handle setup phases
    if (gameState.gamePhase === GAME_PHASES.REMOVE_BLACK && this.player === PIECE_TYPES.BLACK) {
      console.log('AI calling getInitialRemoval for BLACK');
      return this.getInitialRemoval(game, PIECE_TYPES.BLACK);
    } else if (gameState.gamePhase === GAME_PHASES.REMOVE_WHITE && this.player === PIECE_TYPES.WHITE) {
      console.log('AI calling getInitialWhiteRemoval for WHITE');
      return this.getInitialWhiteRemoval(game);
    }
    
    // Handle regular gameplay
    if (gameState.gamePhase === GAME_PHASES.PLAYING && gameState.currentPlayer === this.player) {
      return this.getPlayMove(game);
    }
    
    return null;
  }

  /**
   * Get initial black piece removal (center or corner)
   */
  getInitialRemoval(game, pieceType) {
    const validPositions = [];
    
    // Add corner positions
    const corners = [
      [0, 0], [0, game.cols - 1],
      [game.rows - 1, 0], [game.rows - 1, game.cols - 1]
    ];
    
    corners.forEach(([row, col]) => {
      if (game.getPiece(row, col) === pieceType) {
        validPositions.push({ row, col });
      }
    });
    
    // Add center positions
    const centerRow = Math.floor(game.rows / 2);
    const centerCol = Math.floor(game.cols / 2);
    
    if (game.rows % 2 === 0 && game.cols % 2 === 0) {
      // Even-sized board: 2x2 center area
      const centers = [
        [centerRow - 1, centerCol - 1], [centerRow - 1, centerCol],
        [centerRow, centerCol - 1], [centerRow, centerCol]
      ];
      centers.forEach(([row, col]) => {
        if (game.getPiece(row, col) === pieceType) {
          validPositions.push({ row, col });
        }
      });
    } else {
      // Odd-sized board: single center
      if (game.getPiece(centerRow, centerCol) === pieceType) {
        validPositions.push({ row: centerRow, col: centerCol });
      }
    }
    
    // Strategy: prefer center for better position control
    const centerPositions = validPositions.filter(pos => game.isCenter(pos.row, pos.col));
    if (centerPositions.length > 0) {
      return this.selectRandomPosition(centerPositions);
    }
    
    return this.selectRandomPosition(validPositions);
  }

  /**
   * Get white's initial removal (must be adjacent to empty space)
   */
  getInitialWhiteRemoval(game) {
    console.log('AI looking for white pieces adjacent to empty spaces');
    const validPositions = [];
    
    for (let row = 0; row < game.rows; row++) {
      for (let col = 0; col < game.cols; col++) {
        const piece = game.getPiece(row, col);
        const isAdjacent = game.isAdjacentToEmpty(row, col);
        if (piece === PIECE_TYPES.WHITE && isAdjacent) {
          console.log(`Found valid white piece at (${row}, ${col})`);
          validPositions.push({ row, col });
        }
      }
    }
    
    console.log(`AI found ${validPositions.length} valid white positions:`, validPositions);
    const selectedPosition = this.selectRandomPosition(validPositions);
    console.log('AI selected position:', selectedPosition);
    return selectedPosition;
  }

  /**
   * Get move during regular gameplay
   */
  getPlayMove(game) {
    const validMoves = game.getValidMoves();
    
    if (validMoves.length === 0) {
      return null;
    }
    
    switch (this.difficulty) {
      case AI_DIFFICULTY.RANDOM:
        return this.selectRandomMove(validMoves);
      case AI_DIFFICULTY.EASY:
        return this.getEasyMove(validMoves, game);
      case AI_DIFFICULTY.MEDIUM:
        return this.getMediumMove(validMoves, game);
      case AI_DIFFICULTY.HARD:
        return this.getHardMove(validMoves, game);
      default:
        return this.selectRandomMove(validMoves);
    }
  }

  /**
   * Random move selection
   */
  selectRandomMove(moves) {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  /**
   * Random position selection
   */
  selectRandomPosition(positions) {
    if (positions.length === 0) return null;
    return positions[Math.floor(Math.random() * positions.length)];
  }

  /**
   * Easy AI: Random moves with slight preference for multiple captures
   */
  getEasyMove(moves, game) {
    // 70% chance to prefer moves with more captures
    if (Math.random() < 0.7) {
      const sortedMoves = moves.sort((a, b) => b.captures.length - a.captures.length);
      const bestCaptureCount = sortedMoves[0].captures.length;
      const bestMoves = sortedMoves.filter(move => move.captures.length === bestCaptureCount);
      return this.selectRandomMove(bestMoves);
    }
    
    return this.selectRandomMove(moves);
  }

  /**
   * Medium AI: Strategic move selection
   */
  getMediumMove(moves, game) {
    // Evaluate each move and pick one of the better ones
    const evaluatedMoves = moves.map(move => ({
      move,
      score: this.evaluateMove(move, game)
    }));
    
    evaluatedMoves.sort((a, b) => b.score - a.score);
    
    // Pick randomly from top 3 moves
    const topMoves = evaluatedMoves.slice(0, Math.min(3, evaluatedMoves.length));
    const selectedMove = this.selectRandomMove(topMoves);
    return selectedMove.move;
  }

  /**
   * Hard AI: Minimax with limited depth
   */
  getHardMove(moves, game) {
    let bestMove = null;
    let bestScore = -Infinity;
    
    for (const move of moves) {
      const gameClone = game.clone();
      gameClone.makeMove(move);
      
      const score = this.minimax(gameClone, 3, false, -Infinity, Infinity);
      
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
    
    return bestMove || this.selectRandomMove(moves);
  }

  /**
   * Evaluate a single move
   */
  evaluateMove(move, game) {
    let score = 0;
    
    // Reward multiple captures
    score += move.captures.length * 10;
    
    // Reward center control
    const finalPosition = move.captures[move.captures.length - 1].landingSquare;
    if (game.isCenter(finalPosition.row, finalPosition.col)) {
      score += 5;
    }
    
    // Reward edge control
    if (this.isEdgePosition(finalPosition, game)) {
      score += 3;
    }
    
    return score;
  }

  /**
   * Minimax algorithm for hard AI
   */
  minimax(game, depth, isMaximizing, alpha, beta) {
    const gameState = game.getGameState();
    
    if (depth === 0 || gameState.gamePhase === GAME_PHASES.GAME_OVER) {
      return this.evaluatePosition(game);
    }
    
    const moves = game.getValidMoves();
    if (moves.length === 0) {
      // Current player loses
      return isMaximizing ? -1000 : 1000;
    }
    
    if (isMaximizing) {
      let maxScore = -Infinity;
      for (const move of moves) {
        const gameClone = game.clone();
        gameClone.makeMove(move);
        const score = this.minimax(gameClone, depth - 1, false, alpha, beta);
        maxScore = Math.max(maxScore, score);
        alpha = Math.max(alpha, score);
        if (beta <= alpha) {
          break; // Alpha-beta pruning
        }
      }
      return maxScore;
    } else {
      let minScore = Infinity;
      for (const move of moves) {
        const gameClone = game.clone();
        gameClone.makeMove(move);
        const score = this.minimax(gameClone, depth - 1, true, alpha, beta);
        minScore = Math.min(minScore, score);
        beta = Math.min(beta, score);
        if (beta <= alpha) {
          break; // Alpha-beta pruning
        }
      }
      return minScore;
    }
  }

  /**
   * Evaluate current position for minimax
   */
  evaluatePosition(game) {
    const gameState = game.getGameState();
    
    if (gameState.gamePhase === GAME_PHASES.GAME_OVER) {
      if (gameState.winner === this.player) {
        return 1000;
      } else {
        return -1000;
      }
    }
    
    let score = 0;
    
    // Count pieces
    let aiPieces = 0;
    let opponentPieces = 0;
    
    for (let row = 0; row < game.rows; row++) {
      for (let col = 0; col < game.cols; col++) {
        const piece = game.getPiece(row, col);
        if (piece === this.player) {
          aiPieces++;
          // Bonus for center control
          if (game.isCenter(row, col)) {
            score += 2;
          }
        } else if (piece === this.opponent) {
          opponentPieces++;
        }
      }
    }
    
    // Mobility (number of available moves)
    const currentPlayer = gameState.currentPlayer;
    const moves = game.getValidMoves();
    
    if (currentPlayer === this.player) {
      score += moves.length * 2;
    } else {
      score -= moves.length * 2;
    }
    
    return score;
  }

  /**
   * Check if position is on edge
   */
  isEdgePosition(position, game) {
    const { row, col } = position;
    return row === 0 || row === game.rows - 1 || col === 0 || col === game.cols - 1;
  }
}

export default KonaneAI;