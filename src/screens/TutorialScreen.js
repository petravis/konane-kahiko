import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView
} from 'react-native';

const COLORS = {
  oceanBlue: '#1B4F72',
  coral: '#FF6B6B', 
  goldenSand: '#F4D03F',
  lavaRock: '#2C3E50',
  pearlWhite: '#FDFEFE',
  lightBlue: '#AED6F1'
};

const TutorialScreen = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const tutorialSteps = [
    {
      title: "Welcome to Kōnane! 🏝️",
      content: `Kōnane is an ancient Hawaiian strategy game played by Polynesian royalty.

The goal is simple: Force your opponent into a position where they cannot make any captures.

The last player able to capture wins!`
    },
    {
      title: "The Board Setup",
      content: `• The game starts with ALL squares filled
• Black and white pieces alternate in a checkerboard pattern
• Common board sizes: 8×8, 10×10, 12×12

Unlike checkers, every square starts occupied!`
    },
    {
      title: "Opening Moves",
      content: `The game begins with two special setup moves:

1. BLACK starts by removing one of their pieces from:
   • The center of the board, OR
   • Any corner of the board

2. WHITE then removes one of their pieces that is orthogonally adjacent (next to) the empty space Black created.

After this, normal play begins.`
    },
    {
      title: "How Pieces Move",
      content: `• ALL moves after setup MUST be captures
• Pieces jump over opponents orthogonally (up, down, left, right)
• NO diagonal movement allowed
• You must land on an empty square after jumping

Think "orthogonal checkers" - but you MUST capture every turn!`
    },
    {
      title: "Multiple Captures",
      content: `• After capturing one piece, you can continue capturing in the SAME direction
• You cannot change direction during your turn
• You must capture at least one piece, but can stop capturing at any time
• Only one of your pieces can move per turn

Chain captures can be very powerful!`
    },
    {
      title: "Winning the Game",
      content: `• The first player who CANNOT make any capture loses
• There are no draws in Kōnane
• Games can be quick (small boards) or very strategic (large boards)

Victory comes from positioning and planning ahead!`
    },
    {
      title: "Strategy Tips",
      content: `• Control the center when possible
• Look for opportunities to create multiple capture chains
• Try to limit your opponent's options
• Sometimes fewer captures now means more options later
• The endgame is all about mobility

Ready to play? Let's start your first game!`
    }
  ];

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigation.navigate('Home');
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    navigation.navigate('Home');
  };

  const handleStartGame = () => {
    navigation.navigate('Game', {
      boardSize: 8,
      aiDifficulty: 'easy',
      playerColor: 1, // Black
      vsAI: true
    });
  };

  const isLastStep = currentStep === tutorialSteps.length - 1;
  const isFirstStep = currentStep === 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
        
        <Text style={styles.progressText}>
          {currentStep + 1} / {tutorialSteps.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.stepContainer}>
          <Text style={styles.stepTitle}>
            {tutorialSteps[currentStep].title}
          </Text>
          
          <Text style={styles.stepContent}>
            {tutorialSteps[currentStep].content}
          </Text>

          {/* Visual examples could be added here */}
          {currentStep === 1 && (
            <View style={styles.visualExample}>
              <Text style={styles.exampleTitle}>Example 8×8 Board Start:</Text>
              <View style={styles.miniBoard}>
                <Text style={styles.boardText}>●○●○●○●○</Text>
                <Text style={styles.boardText}>○●○●○●○●</Text>
                <Text style={styles.boardText}>●○●○●○●○</Text>
                <Text style={styles.boardText}>○●○●○●○●</Text>
                <Text style={styles.boardText}>●○●○●○●○</Text>
                <Text style={styles.boardText}>○●○●○●○●</Text>
                <Text style={styles.boardText}>●○●○●○●○</Text>
                <Text style={styles.boardText}>○●○●○●○●</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.navigation}>
        <TouchableOpacity 
          style={[styles.navButton, isFirstStep && styles.disabledButton]}
          onPress={handlePrevious}
          disabled={isFirstStep}
        >
          <Text style={[styles.navButtonText, isFirstStep && styles.disabledText]}>
            ← Previous
          </Text>
        </TouchableOpacity>

        {isLastStep ? (
          <TouchableOpacity style={styles.playButton} onPress={handleStartGame}>
            <Text style={styles.playButtonText}>🎮 Play Now!</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
            <Text style={styles.nextButtonText}>Next →</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.pearlWhite,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightBlue,
  },
  
  skipButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  
  skipText: {
    color: COLORS.coral,
    fontSize: 16,
    fontWeight: '600',
  },
  
  progressText: {
    fontSize: 16,
    color: COLORS.lavaRock,
    fontWeight: '500',
  },
  
  content: {
    padding: 20,
    flexGrow: 1,
  },
  
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  
  stepTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.oceanBlue,
    marginBottom: 20,
    textAlign: 'center',
  },
  
  stepContent: {
    fontSize: 18,
    color: COLORS.lavaRock,
    lineHeight: 28,
    textAlign: 'left',
    marginBottom: 30,
  },
  
  visualExample: {
    alignItems: 'center',
    backgroundColor: COLORS.lightBlue,
    borderRadius: 12,
    padding: 20,
    marginVertical: 20,
  },
  
  exampleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.oceanBlue,
    marginBottom: 15,
  },
  
  miniBoard: {
    backgroundColor: COLORS.lavaRock,
    padding: 10,
    borderRadius: 8,
  },
  
  boardText: {
    fontSize: 16,
    color: COLORS.pearlWhite,
    fontFamily: 'Courier New',
    letterSpacing: 2,
    textAlign: 'center',
  },
  
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightBlue,
  },
  
  navButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.lightBlue,
    borderRadius: 8,
  },
  
  disabledButton: {
    backgroundColor: '#E0E0E0',
  },
  
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.oceanBlue,
  },
  
  disabledText: {
    color: '#999',
  },
  
  nextButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    backgroundColor: COLORS.oceanBlue,
    borderRadius: 8,
  },
  
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.pearlWhite,
  },
  
  playButton: {
    paddingHorizontal: 25,
    paddingVertical: 15,
    backgroundColor: COLORS.coral,
    borderRadius: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  
  playButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.pearlWhite,
  },
});

export default TutorialScreen;