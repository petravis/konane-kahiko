import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Text,
  Alert
} from 'react-native';
import { PIECE_TYPES, GAME_PHASES } from '../services/gameLogic';

const { width: screenWidth } = Dimensions.get('window');

// Colors inspired by Hawaiian aesthetic
const COLORS = {
  oceanBlue: '#1B4F72',
  coral: '#FF6B6B', 
  goldenSand: '#F4D03F',
  lavaRock: '#2C3E50',
  pearlWhite: '#FDFEFE',
  lightBlue: '#AED6F1',
  darkCoral: '#E74C3C'
};

const GameBoard = ({ 
  game, 
  onPiecePress, 
  onSquarePress,
  selectedPiece,
  validMoves,
  gamePhase,
  lastAIMove
}) => {
  const [boardSize, setBoardSize] = useState(0);
  const [squareSize, setSquareSize] = useState(0);

  useEffect(() => {
    // Calculate board dimensions - make smaller for web
    const padding = 80;
    const maxBoardSize = Math.min(screenWidth - padding, 400); // Cap at 400px
    setBoardSize(maxBoardSize);
    setSquareSize(maxBoardSize / Math.max(game.rows, game.cols));
  }, [game.rows, game.cols]);

  const getPieceStyle = useCallback((piece, row, col) => {
    const baseStyle = [styles.piece];
    
    switch (piece) {
      case PIECE_TYPES.BLACK:
        baseStyle.push(styles.blackPiece);
        break;
      case PIECE_TYPES.WHITE:
        baseStyle.push(styles.whitePiece);
        break;
      case PIECE_TYPES.EMPTY:
        baseStyle.push(styles.emptyPiece);
        break;
    }

    // Highlight selected piece
    if (selectedPiece && selectedPiece.row === row && selectedPiece.col === col) {
      baseStyle.push(styles.selectedPiece);
    }

    return baseStyle;
  }, [selectedPiece]);

  const getSquareStyle = useCallback((row, col) => {
    const baseStyle = [
      styles.square,
      { width: squareSize, height: squareSize }
    ];

    // Checkerboard background (subtle)
    if ((row + col) % 2 === 0) {
      baseStyle.push(styles.darkSquare);
    } else {
      baseStyle.push(styles.lightSquare);
    }

    // Highlight valid move targets
    const isValidTarget = validMoves.some(move => 
      move.captures.some(capture => 
        capture.landingSquare.row === row && capture.landingSquare.col === col
      )
    );
    
    if (isValidTarget) {
      baseStyle.push(styles.validMoveSquare);
    }

    // Highlight AI moves
    if (lastAIMove) {
      if (lastAIMove.type === 'remove' && 
          lastAIMove.position.row === row && lastAIMove.position.col === col) {
        baseStyle.push(styles.aiMoveSquare);
      } else if (lastAIMove.type === 'capture') {
        // Highlight AI's destination
        if (lastAIMove.to.row === row && lastAIMove.to.col === col) {
          baseStyle.push(styles.aiMoveSquare);
        }
        // Highlight captured pieces
        if (lastAIMove.captures.some(cap => cap.captured.row === row && cap.captured.col === col)) {
          baseStyle.push(styles.capturedSquare);
        }
      }
    }

    return baseStyle;
  }, [squareSize, validMoves]);

  const handleSquarePress = useCallback((row, col) => {
    if (onSquarePress) {
      onSquarePress(row, col);
    }
    
    if (onPiecePress && game.getPiece(row, col) !== PIECE_TYPES.EMPTY) {
      onPiecePress(row, col);
    }
  }, [game, onSquarePress, onPiecePress]);

  const renderPiece = useCallback((piece, row, col) => {
    if (piece === PIECE_TYPES.EMPTY) {
      return null;
    }

    return (
      <View style={getPieceStyle(piece, row, col)}>
        {piece === PIECE_TYPES.BLACK && (
          <Text style={styles.pieceText}>●</Text>
        )}
        {piece === PIECE_TYPES.WHITE && (
          <Text style={styles.pieceText}>○</Text>
        )}
      </View>
    );
  }, [getPieceStyle]);

  const renderSquare = (row, col) => {
    const piece = game.getPiece(row, col);
    
    return (
      <TouchableOpacity
        key={`${row}-${col}`}
        style={getSquareStyle(row, col)}
        onPress={() => handleSquarePress(row, col)}
        activeOpacity={0.7}
      >
        {renderPiece(piece, row, col)}
      </TouchableOpacity>
    );
  };

  const renderRow = (row) => {
    const squares = [];
    for (let col = 0; col < game.cols; col++) {
      squares.push(renderSquare(row, col));
    }
    
    return (
      <View key={`row-${row}`} style={styles.row}>
        {squares}
      </View>
    );
  };

  const renderBoard = () => {
    const rows = [];
    for (let row = 0; row < game.rows; row++) {
      rows.push(renderRow(row));
    }
    return rows;
  };

  const getInstructionText = () => {
    switch (gamePhase) {
      case GAME_PHASES.REMOVE_BLACK:
        return "Black: Remove a piece from center or corner";
      case GAME_PHASES.REMOVE_WHITE:
        return "White: Remove a piece next to the empty space";
      case GAME_PHASES.PLAYING:
        const currentPlayerName = game.currentPlayer === PIECE_TYPES.BLACK ? 'Black' : 'White';
        return `${currentPlayerName}'s turn - Select piece to move`;
      case GAME_PHASES.GAME_OVER:
        const winnerName = game.winner === PIECE_TYPES.BLACK ? 'Black' : 'White';
        return `Game Over - ${winnerName} wins!`;
      default:
        return "Kōnane";
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.instructionContainer}>
        <Text style={styles.instructionText}>
          {getInstructionText()}
        </Text>
      </View>
      
      <View style={[styles.board, { width: boardSize, height: boardSize }]}>
        {renderBoard()}
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          Moves: {game.moveHistory.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.pearlWhite,
    paddingVertical: 20,
  },
  
  instructionContainer: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  
  instructionText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.oceanBlue,
    textAlign: 'center',
  },
  
  board: {
    backgroundColor: COLORS.lavaRock,
    borderRadius: 8,
    padding: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  row: {
    flexDirection: 'row',
  },
  
  square: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: COLORS.lavaRock,
  },
  
  lightSquare: {
    backgroundColor: COLORS.goldenSand,
  },
  
  darkSquare: {
    backgroundColor: '#E8C547', // Slightly darker sand
  },
  
  validMoveSquare: {
    backgroundColor: COLORS.lightBlue,
    borderColor: COLORS.oceanBlue,
    borderWidth: 2,
  },
  
  aiMoveSquare: {
    backgroundColor: '#90EE90', // Light green
    borderColor: '#32CD32',     // Lime green
    borderWidth: 3,
    shadowColor: '#32CD32',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 6,
  },
  
  capturedSquare: {
    backgroundColor: '#FFB6C1', // Light pink
    borderColor: COLORS.coral,
    borderWidth: 2,
    opacity: 0.7,
  },
  
  piece: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '80%',
    height: '80%',
    borderRadius: 100,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
  },
  
  blackPiece: {
    backgroundColor: COLORS.lavaRock,
    borderWidth: 2,
    borderColor: '#1A1A1A',
  },
  
  whitePiece: {
    backgroundColor: COLORS.pearlWhite,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  
  emptyPiece: {
    backgroundColor: 'transparent',
  },
  
  selectedPiece: {
    borderColor: COLORS.coral,
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  
  pieceText: {
    fontSize: 24,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  
  infoContainer: {
    marginTop: 20,
  },
  
  infoText: {
    fontSize: 16,
    color: COLORS.oceanBlue,
    fontWeight: '500',
  },
});

export default GameBoard;