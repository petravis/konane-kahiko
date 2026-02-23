/**
 * GameOverOverlay — animated win/lose celebration screen
 * Uses only React Native built-in Animated API
 */
import React, { useEffect, useRef, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { COLORS, FONTS, SHADOWS, HAWAIIAN } from '../theme';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

/* ── Confetti Particle ────────────────────────────────────── */
const Particle = ({ delay, color, startX, startY }) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  const endX = (Math.random() - 0.5) * SCREEN_W * 0.8;
  const endY = -(Math.random() * SCREEN_H * 0.4 + 100);

  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 300, easing: Easing.out(Easing.back(2)), useNativeDriver: true }),
        Animated.timing(translateY, {
          toValue: endY,
          duration: 1800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: endX,
          duration: 1800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(rotate, {
          toValue: (Math.random() - 0.5) * 10,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(1000),
          Animated.timing(opacity, { toValue: 0, duration: 800, useNativeDriver: true }),
        ]),
      ]),
    ]);
    anim.start();
  }, []);

  const size = 6 + Math.random() * 10;
  const isRound = Math.random() > 0.5;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: startX,
        top: startY,
        width: size,
        height: isRound ? size : size * 0.5,
        borderRadius: isRound ? size / 2 : 2,
        backgroundColor: color,
        opacity,
        transform: [
          { translateX },
          { translateY },
          { scale },
          { rotate: rotate.interpolate({ inputRange: [-10, 10], outputRange: ['-360deg', '360deg'] }) },
        ],
      }}
    />
  );
};

/* ── Main Overlay ─────────────────────────────────────────── */
const GameOverOverlay = ({ isWin, onPlayAgain, onGoHome }) => {
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.5)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const titleScale = useRef(new Animated.Value(0.3)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0.3)).current;

  const phrase = useMemo(() => {
    const pool = isWin ? HAWAIIAN.win : HAWAIIAN.lose;
    return pool[Math.floor(Math.random() * pool.length)];
  }, [isWin]);

  // Confetti particles (win only)
  const particles = useMemo(() => {
    if (!isWin) return [];
    const colors = [COLORS.gold, COLORS.coral, COLORS.sand, COLORS.oceanMid, '#FF9F43', '#EE5A24', '#A3CB38', COLORS.white];
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      delay: Math.random() * 600,
      startX: SCREEN_W / 2 - 5,
      startY: SCREEN_H * 0.35,
    }));
  }, [isWin]);

  useEffect(() => {
    Animated.sequence([
      // Fade in backdrop
      Animated.timing(overlayOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      // Card entrance
      Animated.parallel([
        Animated.spring(cardScale, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
        Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      // Title pop
      Animated.parallel([
        Animated.spring(titleScale, { toValue: 1, friction: 4, tension: 100, useNativeDriver: true }),
        Animated.timing(titleOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]),
      // Buttons fade in
      Animated.timing(buttonOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Glow pulse loop for win
    if (isWin) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowPulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
          Animated.timing(glowPulse, { toValue: 0.3, duration: 1000, useNativeDriver: true }),
        ])
      ).start();
    }
  }, []);

  return (
    <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
      {/* Confetti */}
      {particles.map(p => (
        <Particle key={p.id} {...p} />
      ))}

      {/* Card */}
      <Animated.View style={[
        styles.card,
        isWin ? styles.cardWin : styles.cardLose,
        { transform: [{ scale: cardScale }], opacity: cardOpacity },
      ]}>
        {/* Glow behind title (win) */}
        {isWin && (
          <Animated.View style={[styles.glow, { opacity: glowPulse }]} pointerEvents="none" />
        )}

        {/* Icon */}
        <Text style={styles.icon}>{isWin ? '🏆' : '🤙'}</Text>

        {/* Title */}
        <Animated.View style={{ transform: [{ scale: titleScale }], opacity: titleOpacity }}>
          <Text style={[styles.title, isWin ? styles.titleWin : styles.titleLose]}>
            {isWin ? 'WINNER!' : 'Good Game!'}
          </Text>
        </Animated.View>

        {/* Hawaiian phrase */}
        <Text style={styles.phrase}>{phrase.phrase}</Text>
        <Text style={styles.meaning}>{phrase.meaning}</Text>
        <Text style={styles.message}>{phrase.message}</Text>

        {/* Buttons */}
        <Animated.View style={[styles.buttons, { opacity: buttonOpacity }]}>
          <TouchableOpacity style={styles.playAgainBtn} onPress={onPlayAgain} activeOpacity={0.8}>
            <Text style={styles.playAgainText}>▶  Play Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.homeBtn} onPress={onGoHome} activeOpacity={0.8}>
            <Text style={styles.homeText}>🏠  Menu</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  card: {
    width: SCREEN_W * 0.82,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    ...SHADOWS.large,
    overflow: 'visible',
  },
  cardWin: {
    backgroundColor: '#1A1A2E',
    borderWidth: 2,
    borderColor: COLORS.gold,
  },
  cardLose: {
    backgroundColor: '#1A1A2E',
    borderWidth: 2,
    borderColor: COLORS.oceanMid,
  },
  glow: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    borderRadius: 34,
    backgroundColor: 'rgba(255,215,0,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.15)',
  },
  icon: {
    fontSize: 56,
    marginBottom: 8,
  },
  title: {
    fontSize: 38,
    fontFamily: FONTS.heading,
    letterSpacing: 3,
    marginBottom: 12,
    textAlign: 'center',
  },
  titleWin: {
    color: COLORS.gold,
    textShadowColor: 'rgba(255,215,0,0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleLose: {
    color: COLORS.waterLight,
  },
  phrase: {
    fontSize: 24,
    fontFamily: FONTS.headingMedium,
    color: COLORS.sand,
    marginBottom: 4,
    textAlign: 'center',
  },
  meaning: {
    fontSize: 14,
    fontFamily: FONTS.bodyLight,
    color: COLORS.textMuted,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  message: {
    fontSize: 16,
    fontFamily: FONTS.body,
    color: COLORS.offWhite,
    marginBottom: 28,
    textAlign: 'center',
  },
  buttons: {
    width: '100%',
    gap: 12,
  },
  playAgainBtn: {
    backgroundColor: COLORS.koaMid,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.koaHoney,
    ...SHADOWS.medium,
  },
  playAgainText: {
    fontSize: 18,
    fontFamily: FONTS.headingMedium,
    color: COLORS.sandPale,
    letterSpacing: 1,
  },
  homeBtn: {
    backgroundColor: 'transparent',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  homeText: {
    fontSize: 16,
    fontFamily: FONTS.body,
    color: COLORS.waterLight,
  },
});

export default GameOverOverlay;
