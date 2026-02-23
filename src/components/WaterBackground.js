/**
 * WaterBackground — smooth continuous ocean animation
 * Shared across HomeScreen and GameScreen
 */
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing } from 'react-native';
import { COLORS } from '../theme';

const WaterBackground = ({ dark = false }) => {
  const flow1 = useRef(new Animated.Value(0)).current;
  const flow2 = useRef(new Animated.Value(0)).current;
  const flow3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Continuous looping — no pause, no bounce, just smooth flow
    const loop = (val, duration) =>
      Animated.loop(
        Animated.timing(val, {
          toValue: 1,
          duration,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
    loop(flow1, 12000).start();
    loop(flow2, 18000).start();
    loop(flow3, 15000).start();
  }, []);

  const base = dark ? '#080E1A' : COLORS.oceanDeep;

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: base }]}>
      {/* Deep slow drift — large shape */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            backgroundColor: dark ? 'rgba(27,79,114,0.25)' : COLORS.oceanBlue,
            opacity: dark ? 0.4 : 0.35,
            width: 500, height: 500, borderRadius: 250,
            top: -100, left: -100,
            transform: [
              {
                translateX: flow1.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: [0, 80, 40, -40, 0],
                }),
              },
              {
                translateY: flow1.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: [0, 30, 60, 30, 0],
                }),
              },
              {
                scale: flow1.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [1, 1.15, 1],
                }),
              },
            ],
          },
        ]}
      />

      {/* Mid layer — medium blob, different rhythm */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            backgroundColor: dark ? 'rgba(46,134,171,0.15)' : COLORS.oceanMid,
            opacity: dark ? 0.3 : 0.2,
            width: 400, height: 400, borderRadius: 200,
            bottom: -50, right: -80,
            transform: [
              {
                translateX: flow2.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: [0, -60, -20, 40, 0],
                }),
              },
              {
                translateY: flow2.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: [0, -40, -70, -30, 0],
                }),
              },
              {
                scale: flow2.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [1.1, 0.95, 1.1],
                }),
              },
            ],
          },
        ]}
      />

      {/* Light caustic shimmer — small, faster */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            backgroundColor: 'rgba(255,255,255,0.06)',
            width: 300, height: 300, borderRadius: 150,
            top: '30%', left: '20%',
            transform: [
              {
                translateX: flow3.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: [0, 50, -30, -60, 0],
                }),
              },
              {
                translateY: flow3.interpolate({
                  inputRange: [0, 0.25, 0.5, 0.75, 1],
                  outputRange: [0, -50, 20, 50, 0],
                }),
              },
              {
                scale: flow3.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.8, 1.2, 0.8],
                }),
              },
            ],
          },
        ]}
      />

      {/* Subtle secondary caustic */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.blob,
          {
            backgroundColor: dark ? 'rgba(168,212,222,0.04)' : 'rgba(168,212,222,0.08)',
            width: 250, height: 250, borderRadius: 125,
            top: '60%', right: '10%',
            transform: [
              {
                translateX: flow1.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [30, -40, 30],
                }),
              },
              {
                translateY: flow3.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [-20, 40, -20],
                }),
              },
            ],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
  },
});

export default WaterBackground;
