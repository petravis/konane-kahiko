/**
 * AnimatedGameBoard v3 — drag-drop, slide animations, dramatic dissolve
 * Uses only React Native built-in Animated API.
 */
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  Animated,
  Easing,
  PanResponder,
  TouchableOpacity,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { PIECE_TYPES, GAME_PHASES } from '../services/gameLogic';
import { FONTS } from '../theme';
import WaterBackground from './WaterBackground';
import soundManager from '../services/soundManager';

const { width: screenWidth } = Dimensions.get('window');

const COLORS = {
  // Ocean water background
  waterDeep: '#8FBFCC',
  waterMid: '#A8D4DE',
  waterLight: '#C5E4EC',
  waterShimmer: 'rgba(255,255,255,0.35)',
  // Koa wood board
  koaLight: '#C49A3C',       // honey koa — light squares
  koaDark: '#5C3420',        // dark walnut koa — dark squares
  koaFrame: '#6B4226',       // board edge
  koaFrameInner: '#7A5030',  // inner edge highlight
  // Lava rock pieces (black)
  lavaRock: '#2A1E1A',
  lavaHighlight: '#4A3830',
  lavaPore: 'rgba(0,0,0,0.3)',
  // Coral stone pieces (white)
  coral: '#E8DDD0',
  coralHighlight: '#F5F0E8',
  coralPore: 'rgba(160,140,120,0.25)',
  // UI accents
  goldenSand: '#D4A843',
  validGlow: 'rgba(200,255,200,0.30)',
  validBorder: 'rgba(120,200,120,0.50)',
};

/* ────────────────────────────────────────────────────────────── */
/*  Piece — enhanced with lava rock / pearl styling               */
/* ────────────────────────────────────────────────────────────── */
const Piece = React.memo(({ piece, size, dimmed }) => {
  if (piece === PIECE_TYPES.EMPTY) return null;
  const isBlack = piece === PIECE_TYPES.BLACK;
  const r = size / 2;

  // Porous texture dots (lava rock or coral)
  const pores = [];
  const poreColor = isBlack ? COLORS.lavaPore : COLORS.coralPore;
  const positions = [
    { t: 0.28, l: 0.22, s: 2.5 }, { t: 0.42, l: 0.55, s: 3 },
    { t: 0.58, l: 0.30, s: 2 },   { t: 0.35, l: 0.70, s: 2.5 },
    { t: 0.50, l: 0.45, s: 3.5 }, { t: 0.65, l: 0.62, s: 2 },
    { t: 0.72, l: 0.38, s: 2.5 }, { t: 0.40, l: 0.18, s: 2 },
    { t: 0.55, l: 0.72, s: 2 },   { t: 0.68, l: 0.50, s: 3 },
    { t: 0.32, l: 0.42, s: 2.5 }, { t: 0.48, l: 0.25, s: 2 },
  ];
  positions.forEach((p, i) => {
    pores.push(
      <View key={i} style={[styles.textureDot, {
        top: size * p.t, left: size * p.l,
        width: p.s, height: p.s,
        backgroundColor: poreColor,
        borderRadius: p.s,
      }]} />
    );
  });

  return (
    <View
      style={[
        styles.piece,
        {
          width: size,
          height: size,
          borderRadius: r,
          backgroundColor: isBlack ? COLORS.lavaRock : COLORS.coral,
          borderWidth: 0.8,
          borderColor: isBlack ? '#1a1210' : '#ccc5b8',
          opacity: dimmed ? 0.2 : 1,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.45,
          shadowRadius: 5,
        },
      ]}
    >
      {/* Top light — 3D roundness */}
      <View
        style={{
          position: 'absolute',
          width: size * 0.45,
          height: size * 0.22,
          borderRadius: size * 0.18,
          backgroundColor: isBlack
            ? 'rgba(255,255,255,0.06)'
            : 'rgba(255,255,255,0.45)',
          top: size * 0.1,
          alignSelf: 'center',
        }}
      />
      {/* Porous texture */}
      {pores}
    </View>
  );
});

/* ────────────────────────────────────────────────────────────── */
/*  Dissolving piece — slower, more dramatic                      */
/* ────────────────────────────────────────────────────────────── */
const DissolvingPiece = ({ piece, size, left, top }) => {
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const flashOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Brief red flash before dissolving
    Animated.sequence([
      // Flash highlight
      Animated.timing(flashOpacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(flashOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      // Then dissolve
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.1,
          duration: 800,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const isBlack = piece === PIECE_TYPES.BLACK;
  return (
    <View style={{ position: 'absolute', left, top, width: size, height: size, zIndex: 20 }}>
      {/* Red flash ring */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: size * 1.4,
          height: size * 1.4,
          borderRadius: size * 0.7,
          backgroundColor: 'rgba(255,80,80,0.35)',
          left: -size * 0.2,
          top: -size * 0.2,
          opacity: flashOpacity,
        }}
      />
      {/* The dissolving piece */}
      <Animated.View
        pointerEvents="none"
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: isBlack ? COLORS.lavaRock : COLORS.coral,
          borderWidth: 0.8,
          borderColor: isBlack ? '#1a1210' : '#ccc5b8',
          opacity,
          transform: [{ scale }],
          shadowColor: '#ff3333',
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.6,
          shadowRadius: 8,
        }}
      />
    </View>
  );
};

/* ────────────────────────────────────────────────────────────── */
/*  Sliding piece overlay (used for BOTH player and AI moves)     */
/* ────────────────────────────────────────────────────────────── */
const SlidingPiece = ({ piece, size, fromLeft, fromTop, dx, dy, duration, onComplete }) => {
  const pos = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;

  useEffect(() => {
    Animated.timing(pos, {
      toValue: { x: dx, y: dy },
      duration: duration || 350,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start(() => {
      if (onComplete) onComplete();
    });
  }, []);

  const isBlack = piece === PIECE_TYPES.BLACK;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: fromLeft,
        top: fromTop,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: isBlack ? COLORS.lavaRock : COLORS.coral,
        borderWidth: 0.8,
        borderColor: isBlack ? '#1a1210' : '#ccc5b8',
        zIndex: 50,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 12,
        transform: [
          { translateX: pos.x },
          { translateY: pos.y },
        ],
      }}
    >
      <View
        style={{
          position: 'absolute',
          width: size * 0.48,
          height: size * 0.26,
          borderRadius: size * 0.2,
          backgroundColor: isBlack
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.55)',
          top: size * 0.1,
          alignSelf: 'center',
        }}
      />
    </Animated.View>
  );
};

/* ────────────────────────────────────────────────────────────── */
/*  Main board                                                    */
/* ────────────────────────────────────────────────────────────── */
const AnimatedGameBoard = ({
  game,
  gamePhase,
  isPlayerTurn,
  onSetupPress,
  onPlayerMove,
  pendingAIMove,
  onAIMoveAnimated,
  gameUpdateTrigger,
}) => {
  const boardSize = useMemo(() => {
    const padding = 60;
    return Math.min(screenWidth - padding, 420);
  }, [game.rows, game.cols]);
  const squareSize = useMemo(() => boardSize / Math.max(game.rows, game.cols), [boardSize, game.rows, game.cols]);
  const pieceSize = squareSize * 0.78;

  /* ── drag state ─────────────────────────────────────────── */
  const [dragInfo, setDragInfo] = useState(null);
  const dragInfoRef = useRef(null);
  const dragPos = useRef(new Animated.ValueXY()).current;
  const dragScale = useRef(new Animated.Value(1)).current;
  useEffect(() => { dragInfoRef.current = dragInfo; }, [dragInfo]);

  /* ── tap-select state ───────────────────────────────────── */
  const [selected, setSelected] = useState(null);
  const [selectedTargets, setSelectedTargets] = useState([]);

  /* ── slide animation (player tap-to-move & AI) ──────────── */
  const [slidingPiece, setSlidingPiece] = useState(null);
  // { fromRow, fromCol, toRow, toCol, piece, onComplete }

  /* ── dissolving captures ────────────────────────────────── */
  const [dissolving, setDissolving] = useState([]);

  /* ── hidden squares (piece is being animated elsewhere) ─── */
  const [hiddenSquares, setHiddenSquares] = useState([]);

  /* ── refs for PanResponder ──────────────────────────────── */
  const stateRef = useRef({});
  useEffect(() => {
    stateRef.current = {
      game, gamePhase, squareSize, pieceSize, isPlayerTurn, onPlayerMove,
      selected, selectedTargets, executePlayerMove, getTargets,
    };
  });

  /* ── clear dissolving after animation ───────────────────── */
  useEffect(() => {
    if (dissolving.length > 0) {
      const t = setTimeout(() => setDissolving([]), 1200);
      return () => clearTimeout(t);
    }
  }, [dissolving]);

  /* ── clear hidden squares when slide finishes ───────────── */
  useEffect(() => {
    if (!slidingPiece) setHiddenSquares([]);
  }, [slidingPiece]);

  /* ── helper: get targets for a piece ────────────────────── */
  const getTargets = useCallback((row, col) => {
    const moves = game.getValidMovesForPiece(row, col);
    const targets = [];
    moves.forEach(m => {
      const final = m.captures[m.captures.length - 1].landingSquare;
      targets.push({ row: final.row, col: final.col, move: m });
    });
    return targets;
  }, [game]);

  /* ── execute player move with slide + dissolve ──────────── */
  const executePlayerMove = useCallback((move, fromRow, fromCol) => {
    const landing = move.captures[move.captures.length - 1].landingSquare;
    const piece = game.getPiece(fromRow, fromCol);

    // Record captures before executing
    const capturedPieces = move.captures.map(c => ({
      row: c.captured.row,
      col: c.captured.col,
      piece: game.getPiece(c.captured.row, c.captured.col),
    }));

    // Hide source piece, show slide animation
    setHiddenSquares([{ row: fromRow, col: fromCol }]);
    setSlidingPiece({
      fromRow, fromCol,
      toRow: landing.row, toCol: landing.col,
      piece,
      onComplete: () => {
        setSlidingPiece(null);
        setHiddenSquares([]);
        // Execute the actual move
        if (onPlayerMove) onPlayerMove(move);
        // Show dissolving captures
        setTimeout(() => {
          setDissolving(capturedPieces);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        }, 50);
      },
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [game, onPlayerMove]);

  /* ── AI move animation ──────────────────────────────────── */
  useEffect(() => {
    if (!pendingAIMove || !squareSize) return;
    const { move } = pendingAIMove;

    if (move.type === 'capture') {
      const { from, captures } = move;
      const landing = captures[captures.length - 1].landingSquare;
      const piece = game.getPiece(from.row, from.col);

      const capturedPieces = captures.map(c => ({
        row: c.captured.row,
        col: c.captured.col,
        piece: game.getPiece(c.captured.row, c.captured.col),
      }));

      setHiddenSquares([{ row: from.row, col: from.col }]);
      setSlidingPiece({
        fromRow: from.row, fromCol: from.col,
        toRow: landing.row, toCol: landing.col,
        piece,
        onComplete: () => {
          setSlidingPiece(null);
          setHiddenSquares([]);
          if (onAIMoveAnimated) onAIMoveAnimated(move);
          setTimeout(() => {
            setDissolving(capturedPieces);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }, 50);
        },
      });
    } else if (move.type === 'remove') {
      const piece = game.getPiece(move.row, move.col);
      if (onAIMoveAnimated) onAIMoveAnimated(move);
      setTimeout(() => {
        setDissolving([{ row: move.row, col: move.col, piece }]);
      }, 30);
    }
  }, [pendingAIMove]);

  /* ── PanResponder ───────────────────────────────────────── */
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gs) =>
          Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,

        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const { game, gamePhase, squareSize, isPlayerTurn } = stateRef.current;
          if (!squareSize) return;

          const col = Math.floor(locationX / squareSize);
          const row = Math.floor(locationY / squareSize);
          if (row < 0 || row >= game.rows || col < 0 || col >= game.cols) return;

          if (gamePhase === GAME_PHASES.REMOVE_BLACK || gamePhase === GAME_PHASES.REMOVE_WHITE) return;

          const piece = game.getPiece(row, col);
          if (gamePhase === GAME_PHASES.PLAYING && isPlayerTurn && piece === game.currentPlayer) {
            const targets = game.getValidMovesForPiece(row, col);
            const flatTargets = [];
            targets.forEach(m => {
              const final = m.captures[m.captures.length - 1].landingSquare;
              flatTargets.push({ row: final.row, col: final.col, move: m });
            });
            if (flatTargets.length > 0) {
              setDragInfo({ row, col, piece, targets: flatTargets });
              setSelected(null);
              setSelectedTargets([]);
              dragPos.setValue({ x: 0, y: 0 });
              dragScale.setValue(1);
              Animated.spring(dragScale, {
                toValue: 1.2,
                friction: 6,
                useNativeDriver: false,
              }).start();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
          }
        },

        onPanResponderMove: (evt, gs) => {
          if (dragInfoRef.current) {
            dragPos.setValue({ x: gs.dx, y: gs.dy });
          }
        },

        onPanResponderRelease: (evt, gs) => {
          const { locationX, locationY } = evt.nativeEvent;
          const { squareSize } = stateRef.current;
          const di = dragInfoRef.current;

          if (!di) return;

          const targetRow = di.row + Math.round(gs.dy / squareSize);
          const targetCol = di.col + Math.round(gs.dx / squareSize);

          const match = di.targets.find(
            t => t.row === targetRow && t.col === targetCol
          );

          if (match) {
            const snapX = (targetCol - di.col) * squareSize;
            const snapY = (targetRow - di.row) * squareSize;
            Animated.parallel([
              Animated.spring(dragPos, {
                toValue: { x: snapX, y: snapY },
                friction: 8,
                useNativeDriver: false,
              }),
              Animated.spring(dragScale, {
                toValue: 1,
                friction: 8,
                useNativeDriver: false,
              }),
            ]).start(() => {
              const fromRow = di.row;
              const fromCol = di.col;
              setDragInfo(null);
              stateRef.current.executePlayerMove(match.move, fromRow, fromCol);
            });
          } else {
            Animated.parallel([
              Animated.spring(dragPos, {
                toValue: { x: 0, y: 0 },
                friction: 6,
                useNativeDriver: false,
              }),
              Animated.spring(dragScale, {
                toValue: 1,
                friction: 6,
                useNativeDriver: false,
              }),
            ]).start(() => {
              setDragInfo(null);
            });
          }
        },

        onPanResponderTerminate: () => {
          Animated.spring(dragPos, {
            toValue: { x: 0, y: 0 },
            friction: 6,
            useNativeDriver: false,
          }).start();
          dragScale.setValue(1);
          setDragInfo(null);
        },
      }),
    []
  );

  useEffect(() => {
    stateRef.current.executePlayerMove = executePlayerMove;
    stateRef.current.getTargets = getTargets;
  });

  /* ── is square hidden (piece animating elsewhere) ───────── */
  const isHidden = useCallback(
    (r, c) =>
      hiddenSquares.some(s => s.row === r && s.col === c) ||
      (dragInfo && dragInfo.row === r && dragInfo.col === c),
    [hiddenSquares, dragInfo]
  );

  /* ── is square a valid target ───────────────────────────── */
  const isTarget = useCallback(
    (r, c) => {
      if (dragInfo) return dragInfo.targets.some(t => t.row === r && t.col === c);
      if (selected) return selectedTargets.some(t => t.row === r && t.col === c);
      return false;
    },
    [dragInfo, selected, selectedTargets]
  );

  /* ── instruction text ───────────────────────────────────── */
  const getInstruction = () => {
    switch (gamePhase) {
      case GAME_PHASES.REMOVE_BLACK:
        return 'Black: tap a piece to remove (center or corner)';
      case GAME_PHASES.REMOVE_WHITE:
        return 'White: tap a piece next to empty space';
      case GAME_PHASES.PLAYING: {
        const name = game.currentPlayer === PIECE_TYPES.BLACK ? 'Black' : 'White';
        return `${name}'s turn — drag to jump`;
      }
      case GAME_PHASES.GAME_OVER: {
        const w = game.winner === PIECE_TYPES.BLACK ? 'Black' : 'White';
        return `🏆 ${w} wins!`;
      }
      default: return 'Kōnane';
    }
  };

  /* ── render square ──────────────────────────────────────── */
  const renderSquare = (row, col) => {
    const piece = game.getPiece(row, col);
    const isDark = (row + col) % 2 === 0;
    const target = isTarget(row, col);
    const hidden = isHidden(row, col);
    const isSelected = selected && selected.row === row && selected.col === col;

    return (
      <View
        key={`${row}-${col}`}
        style={[
          styles.square,
          {
            width: squareSize,
            height: squareSize,
            backgroundColor: isDark ? COLORS.koaDark : COLORS.koaLight,
            borderColor: 'rgba(0,0,0,0.06)',
          },
          target && { backgroundColor: 'rgba(46,204,113,0.35)', borderColor: '#2ECC71', borderWidth: 2 },
          isSelected && { borderColor: '#FFD700', borderWidth: 2.5, backgroundColor: 'rgba(255,215,0,0.2)' },
        ]}
      >
        {!hidden && <Piece piece={piece} size={pieceSize} />}
      </View>
    );
  };

  /* ── setup overlay ──────────────────────────────────────── */
  const renderSetupOverlay = () => {
    if (gamePhase !== GAME_PHASES.REMOVE_BLACK && gamePhase !== GAME_PHASES.REMOVE_WHITE) return null;
    const cells = [];
    for (let r = 0; r < game.rows; r++) {
      for (let c = 0; c < game.cols; c++) {
        cells.push(
          <TouchableOpacity
            key={`setup-${r}-${c}`}
            style={{ position: 'absolute', left: c * squareSize, top: r * squareSize, width: squareSize, height: squareSize }}
            activeOpacity={0.6}
            onPress={() => onSetupPress && onSetupPress(r, c)}
          />
        );
      }
    }
    return <View style={StyleSheet.absoluteFill}>{cells}</View>;
  };

  /* ── tap overlay (playing phase) ────────────────────────── */
  const renderTapOverlay = () => {
    if (gamePhase !== GAME_PHASES.PLAYING || !isPlayerTurn) return null;
    const cells = [];
    for (let r = 0; r < game.rows; r++) {
      for (let c = 0; c < game.cols; c++) {
        cells.push(
          <TouchableOpacity
            key={`tap-${r}-${c}`}
            style={{ position: 'absolute', left: c * squareSize, top: r * squareSize, width: squareSize, height: squareSize }}
            activeOpacity={1}
            onPress={() => {
              if (dragInfo) return;
              const piece = game.getPiece(r, c);
              if (piece === game.currentPlayer) {
                const targets = getTargets(r, c);
                if (targets.length > 0) {
                  setSelected({ row: r, col: c });
                  setSelectedTargets(targets);
                  soundManager.play('select');
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
              } else if (selected) {
                const match = selectedTargets.find(t => t.row === r && t.col === c);
                if (match) {
                  executePlayerMove(match.move, selected.row, selected.col);
                  setSelected(null);
                  setSelectedTargets([]);
                } else {
                  setSelected(null);
                  setSelectedTargets([]);
                }
              }
            }}
          />
        );
      }
    }
    return <View style={StyleSheet.absoluteFill} pointerEvents="box-none">{cells}</View>;
  };

  /* ── drag piece overlay ─────────────────────────────────── */
  const renderDragPiece = () => {
    if (!dragInfo || !squareSize) return null;
    const left = dragInfo.col * squareSize + (squareSize - pieceSize) / 2;
    const top = dragInfo.row * squareSize + (squareSize - pieceSize) / 2;
    const isBlack = dragInfo.piece === PIECE_TYPES.BLACK;

    return (
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left, top,
          width: pieceSize, height: pieceSize,
          borderRadius: pieceSize / 2,
          backgroundColor: isBlack ? COLORS.lavaRock : COLORS.coral,
          borderWidth: 2,
          borderColor: COLORS.goldenSand,
          zIndex: 50,
          shadowColor: '#8B6914',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.5,
          shadowRadius: 10,
          elevation: 14,
          transform: [
            { translateX: dragPos.x },
            { translateY: dragPos.y },
            { scale: dragScale },
          ],
        }}
      >
        <View
          style={{
            position: 'absolute',
            width: pieceSize * 0.48, height: pieceSize * 0.26,
            borderRadius: pieceSize * 0.2,
            backgroundColor: isBlack ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.55)',
            top: pieceSize * 0.1, alignSelf: 'center',
          }}
        />
      </Animated.View>
    );
  };

  /* ── sliding piece overlay ──────────────────────────────── */
  const renderSlidingPiece = () => {
    if (!slidingPiece || !squareSize) return null;
    const { fromRow, fromCol, toRow, toCol, piece, onComplete } = slidingPiece;
    const fromLeft = fromCol * squareSize + (squareSize - pieceSize) / 2;
    const fromTop = fromRow * squareSize + (squareSize - pieceSize) / 2;
    const dx = (toCol - fromCol) * squareSize;
    const dy = (toRow - fromRow) * squareSize;

    return (
      <SlidingPiece
        key={`slide-${fromRow}-${fromCol}-${toRow}-${toCol}`}
        piece={piece}
        size={pieceSize}
        fromLeft={fromLeft}
        fromTop={fromTop}
        dx={dx}
        dy={dy}
        duration={380}
        onComplete={onComplete}
      />
    );
  };

  /* ── dissolving pieces ──────────────────────────────────── */
  const renderDissolving = () => {
    if (dissolving.length === 0 || !squareSize) return null;
    return dissolving.map((d, i) => (
      <DissolvingPiece
        key={`dissolve-${i}-${d.row}-${d.col}`}
        piece={d.piece}
        size={pieceSize}
        left={d.col * squareSize + (squareSize - pieceSize) / 2}
        top={d.row * squareSize + (squareSize - pieceSize) / 2}
      />
    ));
  };

  /* ── render board ───────────────────────────────────────── */
  const renderBoard = () => {
    const rows = [];
    for (let r = 0; r < game.rows; r++) {
      const squares = [];
      for (let c = 0; c < game.cols; c++) {
        squares.push(renderSquare(r, c));
      }
      rows.push(<View key={`row-${r}`} style={styles.row}>{squares}</View>);
    }
    return rows;
  };

  return (
    <View style={styles.container}>
      {/* Animated water background */}
      <WaterBackground dark />

      <View style={styles.instructionContainer}>
        <Text style={styles.instructionText}>{getInstruction()}</Text>
      </View>

      <View style={[styles.boardFrame, { width: boardSize + 20, height: boardSize + 20 }]}>
        <View
          style={[styles.board, { width: boardSize, height: boardSize }]}
          {...panResponder.panHandlers}
        >
          {renderBoard()}
          {renderDragPiece()}
          {renderSlidingPiece()}
          {renderDissolving()}
          {renderSetupOverlay()}
          {!dragInfo && renderTapOverlay()}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  /* water background now handled by WaterBackground component */
  instructionContainer: {
    marginBottom: 16,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: 'rgba(90,60,30,0.75)',
    borderRadius: 20,
    zIndex: 10,
  },
  instructionText: {
    fontSize: 15,
    fontFamily: FONTS.bodyBold,
    color: '#F5E6C8',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  boardFrame: {
    backgroundColor: COLORS.koaFrame,
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 14,
    borderWidth: 1.5,
    borderColor: COLORS.koaFrameInner,
    zIndex: 10,
  },
  board: {
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  row: {
    flexDirection: 'row',
  },
  square: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
  },
  targetSquare: {
    backgroundColor: 'rgba(46,204,113,0.3)',
    borderColor: 'rgba(46,204,113,0.6)',
    borderRadius: 3,
  },
  selectedSquare: {
    borderColor: '#E8C860',
    borderRadius: 3,
  },
  piece: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  textureDot: {
    position: 'absolute',
    borderRadius: 10,
  },
});

export default AnimatedGameBoard;
