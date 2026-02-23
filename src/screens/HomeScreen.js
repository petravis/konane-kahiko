import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Animated,
  Easing,
  Dimensions,
  Platform,
  StatusBar,
} from 'react-native';

import { PIECE_TYPES } from '../services/gameLogic';
import { AI_DIFFICULTY } from '../services/aiPlayer';
import { COLORS, FONTS, SHADOWS } from '../theme';
import WaterBackground from '../components/WaterBackground';
import soundManager from '../services/soundManager';

const { width: SCREEN_W } = Dimensions.get('window');

/* ── Mini piece icon ──────────────────────────────────────── */
const PieceIcon = ({ isBlack, size = 22 }) => (
  <View style={{
    width: size, height: size, borderRadius: size / 2,
    backgroundColor: isBlack ? COLORS.lavaBlack : COLORS.coralStone,
    borderWidth: 1,
    borderColor: isBlack ? '#1a1210' : '#ccc5b8',
    ...SHADOWS.small,
  }} />
);

/* WaterBackground imported from components */

/* ── Koa wood card ────────────────────────────────────────── */
const KoaCard = ({ children, style }) => (
  <View style={[styles.koaCard, style]}>
    <View style={styles.koaCardInner}>
      {children}
    </View>
  </View>
);

/* ── Option pill button ───────────────────────────────────── */
const OptionPill = ({ label, description, selected, onPress, icon }) => (
  <TouchableOpacity
    style={[styles.pill, selected && styles.pillSelected]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    {icon && <View style={styles.pillIcon}>{icon}</View>}
    <Text style={[styles.pillLabel, selected && styles.pillLabelSelected]}>{label}</Text>
    {description && (
      <Text style={[styles.pillDesc, selected && styles.pillDescSelected]}>{description}</Text>
    )}
  </TouchableOpacity>
);

/* ── Main Screen ──────────────────────────────────────────── */
const HomeScreen = ({ navigation }) => {
  const [boardSize, setBoardSize] = useState(8);
  const [aiDifficulty, setAIDifficulty] = useState(AI_DIFFICULTY.EASY);
  const [gameMode, setGameMode] = useState('ai');
  const [playerColor, setPlayerColor] = useState(PIECE_TYPES.BLACK);

  const titleScale = useRef(new Animated.Value(0.8)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(titleScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
        Animated.timing(titleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.timing(contentOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();

    // Load sounds and start ambient music from the menu
    soundManager.loadAll().then(() => {
      setTimeout(() => soundManager.startAmbient(), 500);
    });
  }, []);

  const boardSizes = [
    { size: 6, label: '6×6', desc: 'Quick' },
    { size: 8, label: '8×8', desc: 'Standard' },
    { size: 10, label: '10×10', desc: 'Extended' },
    { size: 12, label: '12×12', desc: 'Expert' },
  ];

  const difficulties = [
    { key: AI_DIFFICULTY.RANDOM, label: 'Random', desc: 'Casual' },
    { key: AI_DIFFICULTY.EASY, label: 'Easy', desc: 'Learning' },
    { key: AI_DIFFICULTY.MEDIUM, label: 'Medium', desc: 'Strategic' },
    { key: AI_DIFFICULTY.HARD, label: 'Hard', desc: 'Advanced' },
  ];

  const handleStartGame = () => {
    navigation.navigate('Game', {
      boardSize,
      aiDifficulty,
      playerColor,
      vsAI: gameMode === 'ai',
    });
  };

  return (
    <View style={styles.container}>
      <WaterBackground />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* Title */}
          <Animated.View style={[styles.header, { opacity: titleOpacity, transform: [{ scale: titleScale }] }]}>
            <Text style={styles.title}>Kōnane</Text>
            <Text style={styles.subtitle}>Hawaiian Strategy Game</Text>
            <View style={styles.titleDivider} />
          </Animated.View>

          <Animated.View style={{ opacity: contentOpacity }}>
            {/* Play Button */}
            <TouchableOpacity style={styles.playButton} onPress={handleStartGame} activeOpacity={0.85}>
              <View style={styles.playButtonInner}>
                <Text style={styles.playButtonText}>E hoʻomaka!</Text>
                <Text style={styles.playButtonSub}>Start Game</Text>
              </View>
            </TouchableOpacity>

            {/* About blurb — prominent placement */}
            <View style={styles.aboutCard}>
              <Text style={styles.aboutTitle}>About Kōnane</Text>
              <Text style={styles.aboutText}>
                An ancient Hawaiian game of strategy and skill. Jump over your opponent's pieces to capture them. 
                The player who cannot make a move loses. Simple rules, deep strategy.
              </Text>
            </View>

            {/* Secondary buttons */}
            <View style={styles.secondaryRow}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => navigation.navigate('Tutorial')}
                activeOpacity={0.7}
              >
                <Text style={styles.secondaryBtnText}>📚 How to Play</Text>
              </TouchableOpacity>
            </View>

            {/* Game Mode */}
            <KoaCard>
              <Text style={styles.sectionTitle}>Game Mode</Text>
              <View style={styles.pillRow}>
                <OptionPill
                  label="vs AI" description="Challenge the computer"
                  selected={gameMode === 'ai'} onPress={() => setGameMode('ai')}
                />
                <OptionPill
                  label="2 Players" description="Local multiplayer"
                  selected={gameMode === 'local'} onPress={() => setGameMode('local')}
                />
              </View>
            </KoaCard>

            {/* Board Size */}
            <KoaCard>
              <Text style={styles.sectionTitle}>Board Size</Text>
              <View style={styles.pillRow}>
                {boardSizes.map(b => (
                  <OptionPill
                    key={b.size} label={b.label} description={b.desc}
                    selected={boardSize === b.size} onPress={() => setBoardSize(b.size)}
                  />
                ))}
              </View>
            </KoaCard>

            {/* AI Difficulty */}
            {gameMode === 'ai' && (
              <KoaCard>
                <Text style={styles.sectionTitle}>Difficulty</Text>
                <View style={styles.pillRow}>
                  {difficulties.map(d => (
                    <OptionPill
                      key={d.key} label={d.label} description={d.desc}
                      selected={aiDifficulty === d.key} onPress={() => setAIDifficulty(d.key)}
                    />
                  ))}
                </View>
              </KoaCard>
            )}

            {/* Player Color */}
            {gameMode === 'ai' && (
              <KoaCard>
                <Text style={styles.sectionTitle}>You Play As</Text>
                <View style={styles.pillRow}>
                  <OptionPill
                    label="Black" description="Move first"
                    selected={playerColor === PIECE_TYPES.BLACK}
                    onPress={() => setPlayerColor(PIECE_TYPES.BLACK)}
                    icon={<PieceIcon isBlack size={18} />}
                  />
                  <OptionPill
                    label="White" description="Move second"
                    selected={playerColor === PIECE_TYPES.WHITE}
                    onPress={() => setPlayerColor(PIECE_TYPES.WHITE)}
                    icon={<PieceIcon isBlack={false} size={18} />}
                  />
                </View>
              </KoaCard>
            )}

            <View style={{ height: 40 }} />
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  safe: { flex: 1 },
  content: { padding: 20, paddingTop: 10 },

  /* Header */
  header: { alignItems: 'center', marginBottom: 24, paddingTop: 16 },
  title: {
    fontSize: 48,
    fontFamily: FONTS.heading,
    color: COLORS.sandPale,
    letterSpacing: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: FONTS.body,
    color: COLORS.waterLight,
    letterSpacing: 2,
    marginTop: 4,
  },
  titleDivider: {
    width: 60,
    height: 2,
    backgroundColor: COLORS.koaHoney,
    marginTop: 12,
    borderRadius: 1,
  },

  /* Play button */
  playButton: {
    marginBottom: 16,
    borderRadius: 18,
    overflow: 'hidden',
    ...SHADOWS.large,
  },
  playButtonInner: {
    backgroundColor: COLORS.koaMid,
    borderRadius: 18,
    paddingVertical: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.koaHoney,
  },
  playButtonText: {
    fontSize: 26,
    fontFamily: FONTS.heading,
    color: COLORS.sandPale,
    letterSpacing: 2,
  },
  playButtonSub: {
    fontSize: 13,
    fontFamily: FONTS.bodyLight,
    color: COLORS.koaLight,
    marginTop: 2,
    letterSpacing: 1,
  },

  /* Secondary buttons */
  secondaryRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  secondaryBtn: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontFamily: FONTS.bodyBold,
    color: COLORS.waterLight,
  },

  /* Koa card */
  koaCard: {
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: COLORS.koaDark,
    borderWidth: 1,
    borderColor: COLORS.koaFrame,
    ...SHADOWS.medium,
    overflow: 'hidden',
  },
  koaCardInner: {
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },

  /* Section titles */
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.headingMedium,
    color: COLORS.koaHoney,
    marginBottom: 12,
    letterSpacing: 1,
  },

  /* Option pills */
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    minWidth: 80,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  pillSelected: {
    backgroundColor: COLORS.koaMid,
    borderColor: COLORS.koaHoney,
    ...SHADOWS.glow(COLORS.koaHoney),
  },
  pillIcon: { marginBottom: 4 },
  pillLabel: {
    fontSize: 15,
    fontFamily: FONTS.bodyBold,
    color: 'rgba(255,255,255,0.6)',
  },
  pillLabelSelected: { color: COLORS.sandPale },
  pillDesc: {
    fontSize: 11,
    fontFamily: FONTS.bodyLight,
    color: 'rgba(255,255,255,0.3)',
    marginTop: 2,
  },
  pillDescSelected: { color: COLORS.koaLight },

  /* About */
  aboutCard: {
    marginTop: 8,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  aboutTitle: {
    fontSize: 16,
    fontFamily: FONTS.headingMedium,
    color: COLORS.waterLight,
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    fontFamily: FONTS.bodyLight,
    color: 'rgba(255,255,255,0.55)',
    lineHeight: 22,
  },
});

export default HomeScreen;
