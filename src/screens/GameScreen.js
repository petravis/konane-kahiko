import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  SafeAreaView,
  Animated,
  Easing,
  Platform,
  StatusBar,
} from 'react-native';

import AnimatedGameBoard from '../components/AnimatedGameBoard';
import GameOverOverlay from '../components/GameOverOverlay';
import KonaneGame, { PIECE_TYPES, GAME_PHASES } from '../services/gameLogic';
import KonaneAI, { AI_DIFFICULTY } from '../services/aiPlayer';
import { COLORS, FONTS, SHADOWS, HAWAIIAN } from '../theme';
import soundManager from '../services/soundManager';
import GameToast from '../components/GameToast';

/* ── Mini piece for score display ─────────────────────────── */
const MiniPiece = ({ isBlack, size = 16 }) => (
  <View style={{
    width: size, height: size, borderRadius: size / 2,
    backgroundColor: isBlack ? COLORS.lavaBlack : COLORS.coralStone,
    borderWidth: 0.8,
    borderColor: isBlack ? '#1a1210' : '#ccc5b8',
  }} />
);

const GameScreen = ({ route, navigation }) => {
  const {
    boardSize = 8,
    aiDifficulty = AI_DIFFICULTY.EASY,
    playerColor = PIECE_TYPES.BLACK,
    vsAI = true,
  } = route?.params || {};

  const [game, setGame] = useState(null);
  const [ai, setAI] = useState(null);
  const [isThinking, setIsThinking] = useState(false);
  const [gameUpdateTrigger, setGameUpdateTrigger] = useState(0);
  const [pendingAIMove, setPendingAIMove] = useState(null);
  const [lastMoveText, setLastMoveText] = useState(null);
  const [showGameOver, setShowGameOver] = useState(false);
  const [sfxOn, setSfxOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [toast, setToast] = useState({ message: null, type: 'player', visible: false });
  const playerStreakRef = useRef(0);
  const aiMovingRef = useRef(false);

  // Animated status text
  const statusOpacity = useRef(new Animated.Value(0)).current;

  // Helper: pick random from array
  const pickRandom = (arr) => arr && arr.length > 0 ? arr[Math.floor(Math.random() * arr.length)] : null;

  // Show a toast reaction
  const showToast = useCallback((message, type = 'player') => {
    if (!message) return;
    setToast({ message: null, visible: false, type }); // reset first
    setTimeout(() => setToast({ message, type, visible: true }), 50);
  }, []);

  const aiPlayer = vsAI
    ? playerColor === PIECE_TYPES.BLACK ? PIECE_TYPES.WHITE : PIECE_TYPES.BLACK
    : null;

  // ── Initialize ─────────────────────────────────────────────
  useEffect(() => {
    const g = new KonaneGame(boardSize, boardSize);
    setGame(g);
    if (vsAI) {
      setAI(new KonaneAI(aiDifficulty, aiPlayer));
    }

    // Load sounds (may already be loaded from HomeScreen) and start ambient
    soundManager.loadAll().then(() => {
      setTimeout(() => {
        soundManager.play('start');
        // startAmbient is a no-op if already playing
        soundManager.startAmbient();
      }, 300);
    });

    return () => {
      soundManager.pauseAmbient();
    };
  }, [boardSize, aiDifficulty, playerColor, vsAI]);

  // ── Derived state ──────────────────────────────────────────
  const gameState = game ? game.getGameState() : null;
  const gamePhase = gameState ? gameState.gamePhase : null;

  const isPlayerTurn = (() => {
    if (!gameState || !vsAI) return true;
    if (gamePhase === GAME_PHASES.REMOVE_BLACK) return playerColor === PIECE_TYPES.BLACK;
    if (gamePhase === GAME_PHASES.REMOVE_WHITE) return playerColor === PIECE_TYPES.WHITE;
    if (gamePhase === GAME_PHASES.PLAYING) return gameState.currentPlayer === playerColor;
    return false;
  })();

  // ── Capture counts ─────────────────────────────────────────
  const captures = useMemo(() => {
    if (!game) return { black: 0, white: 0 };
    let black = 0, white = 0;
    for (const move of game.moveHistory) {
      if (move.player === PIECE_TYPES.BLACK) black += move.captures?.length || 0;
      if (move.player === PIECE_TYPES.WHITE) white += move.captures?.length || 0;
    }
    return { black, white };
  }, [game, gameUpdateTrigger]);

  // ── Animate status text ────────────────────────────────────
  const showStatus = useCallback((text) => {
    setLastMoveText(text);
    statusOpacity.setValue(0);
    Animated.sequence([
      Animated.timing(statusOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2500),
      Animated.timing(statusOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setLastMoveText(null));
  }, []);

  // ── AI moves (staged for animation) ────────────────────────
  useEffect(() => {
    if (!game || !ai || aiMovingRef.current || pendingAIMove) return;
    const gs = game.getGameState();
    if (gs.gamePhase === GAME_PHASES.GAME_OVER) return;

    const isAITurn =
      (gs.gamePhase === GAME_PHASES.REMOVE_BLACK && ai.player === PIECE_TYPES.BLACK) ||
      (gs.gamePhase === GAME_PHASES.REMOVE_WHITE && ai.player === PIECE_TYPES.WHITE) ||
      (gs.gamePhase === GAME_PHASES.PLAYING && gs.currentPlayer === ai.player);

    if (!isAITurn) return;

    aiMovingRef.current = true;
    setIsThinking(true);

    setTimeout(() => {
      try {
        const aiMove = ai.getMove(game);
        if (!aiMove) {
          aiMovingRef.current = false;
          setIsThinking(false);
          return;
        }
        if (gs.gamePhase === GAME_PHASES.REMOVE_WHITE || gs.gamePhase === GAME_PHASES.REMOVE_BLACK) {
          setPendingAIMove({ move: { type: 'remove', row: aiMove.row, col: aiMove.col } });
        } else if (gs.gamePhase === GAME_PHASES.PLAYING) {
          setPendingAIMove({ move: { type: 'capture', ...aiMove } });
        }
      } catch (err) {
        console.error('AI error:', err);
        aiMovingRef.current = false;
        setIsThinking(false);
      }
    }, 600);
  }, [game, ai, gameUpdateTrigger, pendingAIMove]);

  // ── AI animation completed → execute the move ──────────────
  const handleAIMoveAnimated = useCallback((move) => {
    if (!game) return;

    if (move.type === 'remove') {
      game.removeInitialPiece(move.row, move.col);
      soundManager.play('place');
    } else if (move.type === 'capture') {
      game.makeMove(move);
      soundManager.play('capture');
      playerStreakRef.current = 0; // AI moved, reset player streak
      const landing = move.captures[move.captures.length - 1].landingSquare;
      showStatus(`AI: ${String.fromCharCode(65 + move.from.col)}${move.from.row + 1} → ${String.fromCharCode(65 + landing.col)}${landing.row + 1}`);

      // AI personality reaction — only on multi-captures or ~15% of moves
      const captureCount = move.captures.length;
      if (captureCount >= 2) {
        showToast(pickRandom(HAWAIIAN.aiMultiCapture), 'ai');
      } else if (Math.random() < 0.15) {
        const talkPool = HAWAIIAN.aiTalk[aiDifficulty] || [];
        if (talkPool.length > 0) showToast(pickRandom(talkPool), 'ai');
      }
    }

    setPendingAIMove(null);
    aiMovingRef.current = false;
    setIsThinking(false);
    setGameUpdateTrigger(p => p + 1);

    setTimeout(() => {
      if (game.isGameOver()) {
        const won = game.winner === playerColor;
        soundManager.play(won ? 'victory' : 'defeat');
        setShowGameOver(true);
      }
    }, 100);
  }, [game, showStatus, playerColor, aiDifficulty, showToast]);

  // ── Player move ────────────────────────────────────────────
  const handlePlayerMove = useCallback((move) => {
    if (!game) return;
    const success = game.makeMove(move);
    if (success) {
      soundManager.play('capture');
      const captureCount = move.captures.length;
      playerStreakRef.current += 1;
      const streak = playerStreakRef.current;

      const landing = move.captures[move.captures.length - 1].landingSquare;
      showStatus(`${String.fromCharCode(65 + move.from.col)}${move.from.row + 1} → ${String.fromCharCode(65 + landing.col)}${landing.row + 1}`);
      setGameUpdateTrigger(p => p + 1);

      // Player reaction toast — only for notable moments
      if (streak >= 4) {
        showToast(pickRandom(HAWAIIAN.playerStreak), 'player');
      } else if (captureCount >= 2) {
        showToast(pickRandom(HAWAIIAN.playerMultiCapture), 'player');
      }

      if (game.isGameOver()) {
        const won = game.winner === playerColor;
        soundManager.play(won ? 'victory' : 'defeat');
        setTimeout(() => setShowGameOver(true), 400);
      }
    }
  }, [game, showStatus, playerColor, showToast]);

  // ── Setup press ────────────────────────────────────────────
  const handleSetupPress = useCallback((row, col) => {
    if (!game || isThinking) return;
    const gs = game.getGameState();
    const piece = game.getPiece(row, col);

    if (gs.gamePhase === GAME_PHASES.REMOVE_BLACK) {
      if (piece === PIECE_TYPES.BLACK && (!vsAI || playerColor === PIECE_TYPES.BLACK)) {
        if (game.removeInitialPiece(row, col)) {
          soundManager.play('place');
          setGameUpdateTrigger(p => p + 1);
        }
      }
    } else if (gs.gamePhase === GAME_PHASES.REMOVE_WHITE) {
      if (piece === PIECE_TYPES.WHITE && (!vsAI || playerColor === PIECE_TYPES.WHITE)) {
        if (game.removeInitialPiece(row, col)) {
          soundManager.play('place');
          setGameUpdateTrigger(p => p + 1);
        }
      }
    }
  }, [game, isThinking, vsAI, playerColor]);

  // ── Undo ───────────────────────────────────────────────────
  const handleUndo = useCallback(() => {
    if (!game || !game.canUndo()) return;
    soundManager.play('undo');
    playerStreakRef.current = 0;
    if (vsAI && game.moveHistory.length >= 2) {
      game.undoLastMove();
      game.undoLastMove();
    } else {
      game.undoLastMove();
    }
    setGameUpdateTrigger(p => p + 1);
    setPendingAIMove(null);
    aiMovingRef.current = false;
    setIsThinking(false);
    setLastMoveText(null);
    setShowGameOver(false);
  }, [game, vsAI]);

  // ── New game ───────────────────────────────────────────────
  const handleNewGame = useCallback(() => {
    if (game) {
      game.reset();
      soundManager.play('start');
      playerStreakRef.current = 0;
      setGameUpdateTrigger(p => p + 1);
      aiMovingRef.current = false;
      setIsThinking(false);
      setPendingAIMove(null);
      setLastMoveText(null);
      setShowGameOver(false);
    }
  }, [game]);

  // ── Loading ────────────────────────────────────────────────
  if (!game || !gameState) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Loading…</Text>
      </SafeAreaView>
    );
  }

  const isWin = gameState.winner === playerColor;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={styles.headerBtnText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.titleArea}>
          <Text style={styles.title}>Kōnane</Text>
        </View>

        <View style={styles.rightButtons}>
          <TouchableOpacity
            style={[styles.headerBtn, game.canUndo() ? styles.undoBtn : styles.headerBtnDisabled]}
            onPress={handleUndo}
            disabled={!game.canUndo()}
            activeOpacity={0.7}
          >
            <Text style={[styles.headerBtnText, !game.canUndo() && styles.headerBtnTextDisabled]}>↩ Undo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.headerBtn, styles.newBtn]} onPress={handleNewGame} activeOpacity={0.7}>
            <Text style={styles.headerBtnText}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Score bar */}
      <View style={styles.scoreBar}>
        <View style={styles.scoreItem}>
          <MiniPiece isBlack size={14} />
          <Text style={styles.scoreLabel}> Black</Text>
          <Text style={styles.scoreValue}>{captures.black}</Text>
        </View>

        {/* Status (middle) */}
        <View style={styles.statusCenter}>
          {isThinking ? (
            <Text style={styles.thinkingText}>{HAWAIIAN.thinking}</Text>
          ) : lastMoveText ? (
            <Animated.Text style={[styles.moveText, { opacity: statusOpacity }]}>{lastMoveText}</Animated.Text>
          ) : gamePhase === GAME_PHASES.PLAYING ? (
            <Text style={styles.turnText}>
              {game.currentPlayer === PIECE_TYPES.BLACK ? '● ' : '○ '}
              {game.currentPlayer === PIECE_TYPES.BLACK ? 'Black' : 'White'}'s turn
            </Text>
          ) : null}
        </View>

        <View style={styles.scoreItem}>
          <Text style={styles.scoreValue}>{captures.white}</Text>
          <Text style={styles.scoreLabel}>White </Text>
          <MiniPiece isBlack={false} size={14} />
        </View>
      </View>

      {/* Board */}
      <AnimatedGameBoard
        game={game}
        gamePhase={gameState.gamePhase}
        isPlayerTurn={isPlayerTurn && !isThinking}
        onSetupPress={handleSetupPress}
        onPlayerMove={handlePlayerMove}
        pendingAIMove={pendingAIMove}
        onAIMoveAnimated={handleAIMoveAnimated}
        gameUpdateTrigger={gameUpdateTrigger}
      />

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          {vsAI ? 'vs AI' : '2 Player'}  •  {boardSize}×{boardSize}
          {vsAI ? `  •  ${aiDifficulty.charAt(0).toUpperCase() + aiDifficulty.slice(1)}` : ''}
        </Text>
        <View style={styles.audioToggles}>
          <TouchableOpacity
            style={styles.audioBtn}
            onPress={() => { const on = soundManager.toggleSFX(); setSfxOn(on); }}
            activeOpacity={0.7}
          >
            <Text style={styles.audioBtnText}>{sfxOn ? '🔊' : '🔇'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.audioBtn}
            onPress={async () => { const on = await soundManager.toggleMusic(); setMusicOn(on); }}
            activeOpacity={0.7}
          >
            <Text style={styles.audioBtnText}>{musicOn ? '🎵' : '🎵✕'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Toast reactions */}
      <GameToast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onDone={() => setToast({ message: null, type: 'player', visible: false })}
      />

      {/* Game Over Overlay */}
      {showGameOver && (
        <GameOverOverlay
          isWin={isWin}
          onPlayAgain={handleNewGame}
          onGoHome={() => navigation.goBack()}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.oceanDeep,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingBottom: Platform.OS === 'android' ? 48 : 0,
  },

  /* Header */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  titleArea: { alignItems: 'center' },
  title: {
    fontSize: 20,
    fontFamily: FONTS.heading,
    color: COLORS.sandPale,
    letterSpacing: 2,
  },
  rightButtons: { flexDirection: 'row', gap: 6 },
  headerBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.koaDark,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.koaFrame,
    ...SHADOWS.small,
  },
  headerBtnDisabled: {
    opacity: 0.3,
  },
  undoBtn: {
    backgroundColor: 'rgba(168,212,222,0.15)',
    borderColor: COLORS.waterLight,
  },
  newBtn: {
    backgroundColor: COLORS.koaMid,
    borderColor: COLORS.koaHoney,
  },
  headerBtnText: {
    fontSize: 14,
    fontFamily: FONTS.bodyBold,
    color: COLORS.sandPale,
  },
  headerBtnTextDisabled: {
    color: 'rgba(255,255,255,0.3)',
  },

  /* Score bar */
  scoreBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  scoreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scoreLabel: {
    fontSize: 12,
    fontFamily: FONTS.body,
    color: 'rgba(255,255,255,0.5)',
  },
  scoreValue: {
    fontSize: 16,
    fontFamily: FONTS.heading,
    color: COLORS.sandPale,
    minWidth: 20,
    textAlign: 'center',
  },
  statusCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 22,
  },
  thinkingText: {
    fontSize: 13,
    fontFamily: FONTS.bodyBold,
    color: COLORS.coral,
    fontStyle: 'italic',
  },
  moveText: {
    fontSize: 13,
    fontFamily: FONTS.body,
    color: COLORS.waterLight,
  },
  turnText: {
    fontSize: 13,
    fontFamily: FONTS.body,
    color: 'rgba(255,255,255,0.45)',
  },

  /* Footer */
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  footerText: {
    fontSize: 12,
    fontFamily: FONTS.bodyLight,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 1,
  },
  audioToggles: {
    flexDirection: 'row',
    gap: 8,
  },
  audioBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  audioBtnText: {
    fontSize: 18,
  },

  loadingText: {
    fontSize: 18,
    fontFamily: FONTS.body,
    color: COLORS.waterLight,
    textAlign: 'center',
    marginTop: 100,
  },
});

export default GameScreen;
