/**
 * Kōnane Game Logic
 * Traditional Hawaiian strategy game implementation
 */

export const PIECE_TYPES = {
  EMPTY: 0,
  BLACK: 1,
  WHITE: 2
};

export const GAME_PHASES = {
  SETUP: 'setup',
  REMOVE_BLACK: 'remove_black',
  REMOVE_WHITE: 'remove_white', 
  PLAYING: 'playing',
  GAME_OVER: 'game_over'
};

export class KonaneGame {
  constructor(rows = 8, cols = 8) {
    this.rows = rows;
    this.cols = cols;
    this.board = [];
    this.currentPlayer = PIECE_TYPES.BLACK;
    this.gamePhase = GAME_PHASES.SETUP;
    this.winner = null;
    this.moveHistory = [];
    
    this.initializeBoard();
  }

  /**
   * Initialize board with alternating checkerboard pattern
   */
  initializeBoard() {
    this.board = [];
    for (let row = 0; row < this.rows; row++) {
      this.board[row] = [];
      for (let col = 0; col < this.cols; col++) {
        // Checkerboard pattern: (row + col) % 2 determines piece color
        this.board[row][col] = (row + col) % 2 === 0 ? PIECE_TYPES.BLACK : PIECE_TYPES.WHITE;
      }
    }
    this.gamePhase = GAME_PHASES.REMOVE_BLACK;
  }

  /**
   * Get piece at position
   */
  getPiece(row, col) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) {
      return null;
    }
    return this.board[row][col];
  }

  /**
   * Set piece at position
   */
  setPiece(row, col, piece) {
    if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
      this.board[row][col] = piece;
    }
  }

  /**
   * Check if position is valid for initial piece removal
   */
  isValidInitialRemoval(row, col, piece) {
    if (this.getPiece(row, col) !== piece) return false;
    
    // Must be center or corner
    const isCenter = this.isCenter(row, col);
    const isCorner = this.isCorner(row, col);
    
    return isCenter || isCorner;
  }

  /**
   * Check if position is center (for odd-sized boards, approximate center)
   */
  isCenter(row, col) {
    const centerRow = Math.floor(this.rows / 2);
    const centerCol = Math.floor(this.cols / 2);
    
    // For even-sized boards, center is 2x2 area
    if (this.rows % 2 === 0 && this.cols % 2 === 0) {
      return (row === centerRow - 1 || row === centerRow) && 
             (col === centerCol - 1 || col === centerCol);
    }
    
    // For odd-sized boards, single center position
    return row === centerRow && col === centerCol;
  }

  /**
   * Check if position is corner
   */
  isCorner(row, col) {
    return (row === 0 || row === this.rows - 1) && 
           (col === 0 || col === this.cols - 1);
  }

  /**
   * Make initial piece removal move
   */
  removeInitialPiece(row, col) {
    if (this.gamePhase === GAME_PHASES.REMOVE_BLACK) {
      if (this.isValidInitialRemoval(row, col, PIECE_TYPES.BLACK)) {
        this.setPiece(row, col, PIECE_TYPES.EMPTY);
        this.gamePhase = GAME_PHASES.REMOVE_WHITE;
        this.currentPlayer = PIECE_TYPES.WHITE;
        return true;
      }
    } else if (this.gamePhase === GAME_PHASES.REMOVE_WHITE) {
      // White must remove piece orthogonally adjacent to the empty space
      if (this.getPiece(row, col) === PIECE_TYPES.WHITE && this.isAdjacentToEmpty(row, col)) {
        this.setPiece(row, col, PIECE_TYPES.EMPTY);
        this.gamePhase = GAME_PHASES.PLAYING;
        this.currentPlayer = PIECE_TYPES.BLACK;
        return true;
      }
    }
    return false;
  }

  /**
   * Check if position is orthogonally adjacent to an empty space
   */
  isAdjacentToEmpty(row, col) {
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right
    
    for (const [dr, dc] of directions) {
      const newRow = row + dr;
      const newCol = col + dc;
      if (this.getPiece(newRow, newCol) === PIECE_TYPES.EMPTY) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get all valid moves for current player
   */
  getValidMoves() {
    if (this.gamePhase !== GAME_PHASES.PLAYING) {
      return [];
    }

    const moves = [];
    
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        if (this.getPiece(row, col) === this.currentPlayer) {
          const pieceMoves = this.getValidMovesForPiece(row, col);
          moves.push(...pieceMoves);
        }
      }
    }
    
    return moves;
  }

  /**
   * Get valid capture moves for a specific piece
   */
  getValidMovesForPiece(row, col) {
    if (this.getPiece(row, col) !== this.currentPlayer) {
      return [];
    }

    const moves = [];
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]; // up, down, left, right
    
    for (const [dr, dc] of directions) {
      const captures = this.findCapturesInDirection(row, col, dr, dc);
      // Generate a move for each possible stopping point (1 capture, 2 captures, etc.)
      for (let i = 1; i <= captures.length; i++) {
        moves.push({
          from: { row, col },
          captures: captures.slice(0, i)
        });
      }
    }
    
    return moves;
  }

  /**
   * Find all possible captures in a given direction
   */
  findCapturesInDirection(startRow, startCol, dr, dc) {
    const captures = [];
    const opponent = this.currentPlayer === PIECE_TYPES.BLACK ? PIECE_TYPES.WHITE : PIECE_TYPES.BLACK;
    
    let currentRow = startRow + dr;
    let currentCol = startCol + dc;
    
    // Must have at least one opponent piece to jump over
    if (this.getPiece(currentRow, currentCol) !== opponent) {
      return [];
    }
    
    // Continue in direction, capturing opponent pieces
    while (this.getPiece(currentRow, currentCol) === opponent) {
      const landingRow = currentRow + dr;
      const landingCol = currentCol + dc;
      
      // Check if we can land after this capture
      if (this.getPiece(landingRow, landingCol) === PIECE_TYPES.EMPTY) {
        captures.push({
          captured: { row: currentRow, col: currentCol },
          landingSquare: { row: landingRow, col: landingCol }
        });
        
        // Continue looking for more captures in same direction
        currentRow = landingRow + dr;
        currentCol = landingCol + dc;
      } else {
        break;
      }
    }
    
    return captures;
  }

  /**
   * Execute a move
   */
  makeMove(move) {
    if (this.gamePhase !== GAME_PHASES.PLAYING) {
      return false;
    }

    const { from, captures } = move;
    
    if (captures.length === 0) {
      return false;
    }

    // Execute the move
    const finalLanding = captures[captures.length - 1].landingSquare;
    
    // Move piece from start to final position
    this.setPiece(finalLanding.row, finalLanding.col, this.currentPlayer);
    this.setPiece(from.row, from.col, PIECE_TYPES.EMPTY);
    
    // Remove captured pieces
    for (const capture of captures) {
      this.setPiece(capture.captured.row, capture.captured.col, PIECE_TYPES.EMPTY);
    }
    
    // Record move
    this.moveHistory.push({
      player: this.currentPlayer,
      from: from,
      captures: captures,
      timestamp: Date.now()
    });
    
    // Switch players
    this.currentPlayer = this.currentPlayer === PIECE_TYPES.BLACK ? PIECE_TYPES.WHITE : PIECE_TYPES.BLACK;
    
    // Check for game over
    if (this.getValidMoves().length === 0) {
      this.gamePhase = GAME_PHASES.GAME_OVER;
      this.winner = this.currentPlayer === PIECE_TYPES.BLACK ? PIECE_TYPES.WHITE : PIECE_TYPES.BLACK;
    }
    
    return true;
  }

  /**
   * Check if game is over
   */
  isGameOver() {
    return this.gamePhase === GAME_PHASES.GAME_OVER;
  }

  /**
   * Get game state for UI
   */
  getGameState() {
    return {
      board: this.board,
      currentPlayer: this.currentPlayer,
      gamePhase: this.gamePhase,
      winner: this.winner,
      validMoves: this.gamePhase === GAME_PHASES.PLAYING ? this.getValidMoves() : [],
      moveCount: this.moveHistory.length
    };
  }

  /**
   * Reset game to initial state
   */
  reset() {
    this.currentPlayer = PIECE_TYPES.BLACK;
    this.gamePhase = GAME_PHASES.SETUP;
    this.winner = null;
    this.moveHistory = [];
    this.initializeBoard();
  }

  /**
   * Undo the last move
   */
  undoLastMove() {
    if (this.moveHistory.length === 0) {
      return false;
    }

    const lastMove = this.moveHistory.pop();
    const { player, from, captures } = lastMove;
    
    // Get the final landing position from the last capture
    const finalLanding = captures[captures.length - 1].landingSquare;
    
    // Restore the moved piece to its original position
    this.setPiece(from.row, from.col, player);
    this.setPiece(finalLanding.row, finalLanding.col, PIECE_TYPES.EMPTY);
    
    // Restore all captured pieces
    for (const capture of captures) {
      // Restore captured piece (opposite color of the player who made the move)
      const capturedPiece = player === PIECE_TYPES.BLACK ? PIECE_TYPES.WHITE : PIECE_TYPES.BLACK;
      this.setPiece(capture.captured.row, capture.captured.col, capturedPiece);
    }
    
    // Restore the current player (who made the move)
    this.currentPlayer = player;
    
    // If we were in game over, restore to playing state
    if (this.gamePhase === GAME_PHASES.GAME_OVER) {
      this.gamePhase = GAME_PHASES.PLAYING;
      this.winner = null;
    }
    
    return true;
  }

  /**
   * Check if undo is possible
   */
  canUndo() {
    return this.moveHistory.length > 0 && this.gamePhase !== GAME_PHASES.REMOVE_BLACK && this.gamePhase !== GAME_PHASES.REMOVE_WHITE;
  }

  /**
   * Create a copy of the game state (for AI simulation)
   */
  clone() {
    const clone = new KonaneGame(this.rows, this.cols);
    clone.board = this.board.map(row => [...row]);
    clone.currentPlayer = this.currentPlayer;
    clone.gamePhase = this.gamePhase;
    clone.winner = this.winner;
    clone.moveHistory = [...this.moveHistory];
    return clone;
  }
}

export default KonaneGame;