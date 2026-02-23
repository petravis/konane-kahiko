/**
 * GameToast — animated floating text reactions during gameplay
 * Pops up, floats upward, fades out
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, Easing } from 'react-native';
import { COLORS, FONTS } from '../theme';

const GameToast = ({ message, type = 'player', visible, onDone }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;
  const scale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (!visible || !message) return;

    // Reset
    opacity.setValue(0);
    translateY.setValue(20);
    scale.setValue(0.5);

    Animated.sequence([
      // Pop in
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]),
      // Hold
      Animated.delay(1200),
      // Float up and fade
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -30, duration: 400, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    ]).start(() => {
      if (onDone) onDone();
    });
  }, [visible, message]);

  if (!visible || !message) return null;

  const isAI = type === 'ai';

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        isAI ? styles.aiContainer : styles.playerContainer,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    >
      <Text style={[styles.text, isAI && styles.aiText]}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: '42%',
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 16,
    zIndex: 90,
  },
  playerContainer: {
    backgroundColor: 'rgba(42,30,26,0.85)',
    borderWidth: 1,
    borderColor: COLORS.koaHoney,
  },
  aiContainer: {
    backgroundColor: 'rgba(13,59,102,0.85)',
    borderWidth: 1,
    borderColor: COLORS.oceanMid,
  },
  text: {
    fontSize: 18,
    fontFamily: FONTS.headingMedium,
    color: COLORS.sandPale,
    textAlign: 'center',
  },
  aiText: {
    color: COLORS.waterLight,
  },
});

export default GameToast;
