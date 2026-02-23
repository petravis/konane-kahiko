/**
 * Kōnane Theme — Hawaiian-inspired design system
 */

export const COLORS = {
  // Ocean waters
  oceanDeep: '#0D3B66',
  oceanBlue: '#1B4F72',
  oceanMid: '#2E86AB',
  waterLight: '#A8D4DE',
  waterPale: '#D4EEF4',

  // Koa wood
  koaDark: '#5C3420',
  koaMid: '#6B4226',
  koaLight: '#C49A3C',
  koaHoney: '#D4A843',
  koaFrame: '#7A5030',

  // Lava rock
  lavaBlack: '#2A1E1A',
  lavaDark: '#2C3E50',

  // Coral & sand
  coral: '#FF6B6B',
  coralDark: '#E74C3C',
  coralStone: '#E8DDD0',
  sand: '#F4D03F',
  sandLight: '#F9E97A',
  sandPale: '#FFF8DC',

  // Neutrals
  white: '#FDFEFE',
  offWhite: '#F5F0E8',
  textDark: '#1A1A1A',
  textMuted: '#6B6B6B',

  // Accents
  gold: '#FFD700',
  greenValid: 'rgba(46,204,113,0.35)',
  greenBorder: '#2ECC71',
};

export const FONTS = {
  heading: 'Poppins_700Bold',
  headingMedium: 'Poppins_600SemiBold',
  body: 'Quicksand_500Medium',
  bodyBold: 'Quicksand_700Bold',
  bodyLight: 'Quicksand_400Regular',
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  glow: (color = '#FFD700') => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 8,
  }),
};

// Hawaiian phrases for game events
export const HAWAIIAN = {
  win: [
    { phrase: "Hoʻomaika'i!", meaning: "Congratulations!", message: "You're one akamai player!" },
    { phrase: "Maikaʻi loa!", meaning: "Excellent!", message: "You crushed it!" },
    { phrase: "Kūpaʻa!", meaning: "Steadfast!", message: "That was solid strategy!" },
    { phrase: "ʻAʻole pilikia!", meaning: "No problem!", message: "You made it look easy!" },
  ],
  lose: [
    { phrase: "Hoʻomau!", meaning: "Keep going!", message: "Every game makes you stronger" },
    { phrase: "ʻAʻohe hana nui ke alu ʻia", meaning: "No task is too big when done together", message: "Try a different strategy!" },
    { phrase: "Paʻa ka hana", meaning: "Practice makes perfect", message: "You'll get 'em next time!" },
    { phrase: "Mai hopohopo", meaning: "Don't worry", message: "Even the best lose sometimes" },
  ],
  start: "E hoʻomaka kākou!",  // Let's begin!
  thinking: "Noʻonoʻo ana...",  // Thinking...
  yourTurn: "Kāu manawa",       // Your turn

  // In-game reactions for player captures
  playerCapture: [
    "Maikaʻi! 👏",        // Good!
    "ʻOi! 🔥",            // Sharp!
    "Pono! ✊",            // Righteous!
    "Hana hou! 🤙",       // Do it again!
    "Imua! 💪",           // Forward!
  ],
  // Multi-capture reactions (2+ pieces in one move)
  playerMultiCapture: [
    "Akamai! 🧠",         // Smart/clever!
    "Kūlia i ka nuʻu! 🏔️",// Strive for the summit!
    "Hui! Big move! 🌊",
    "Hoʻokele! 🚀",       // Navigate (like a master)!
  ],
  // Capture streak reactions (3+ captures in a row)
  playerStreak: [
    "On fire! Ahi! 🔥🔥",
    "Unstoppable! Mana nui! ⚡",
    "Legendary! Moʻolelo! 👑",
  ],

  // AI trash talk — escalates with difficulty
  aiTalk: {
    random: [], // random AI doesn't talk
    easy: [
      "Not bad... for a beginner 😏",
      "Lucky move! 🍀",
      "Hmm, interesting...",
      "Okay okay, I see you 👀",
    ],
    medium: [
      "You sure about that? 🤔",
      "Bold strategy... let's see 😎",
      "I've seen better moves 💅",
      "My turn now... watch this 👀",
      "Hoʻopaʻa! Brace yourself! 🌊",
    ],
    hard: [
      "Cute move. My turn. 😈",
      "You're making this too easy 💀",
      "Is that really your best? 🥱",
      "Paʻakikī! Things just got hard for you 🌋",
      "I calculated 47 moves ahead. You? 🧮",
      "Auē! That was a mistake... 👁️",
    ],
  },

  // AI reactions when AI captures player's piece
  aiCapture: [
    "Aha! 😏",
    "Mine now! 🖐️",
    "Mahalo for that piece 🤙",
  ],
  aiMultiCapture: [
    "Too easy! 💅",
    "Double trouble! 🌊🌊",
    "Boom! Paʻi ka lewa! 💥",
  ],
};
