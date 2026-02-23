/**
 * SoundManager — audio system for Kōnane
 * Uses expo-av for sound effects and ambient music
 */
import { Audio } from 'expo-av';

// Sound file references
const SOUND_FILES = {
  select: require('../../assets/sounds/select.mp3'),
  place: require('../../assets/sounds/place.mp3'),
  capture: require('../../assets/sounds/capture.mp3'),
  slide: require('../../assets/sounds/slide.mp3'),
  victory: require('../../assets/sounds/victory.mp3'),
  defeat: require('../../assets/sounds/defeat.mp3'),
  undo: require('../../assets/sounds/undo.mp3'),
  start: require('../../assets/sounds/start.mp3'),
};

const AMBIENT_FILE = require('../../assets/sounds/ocean-ambient.mp3');

class SoundManager {
  constructor() {
    this.sounds = {};
    this.ambient = null;
    this.loaded = false;
    this.enabled = true;
    this.musicEnabled = true;
    this.musicVolume = 0.15;
  }

  /**
   * Load all sound effects into memory
   */
  async loadAll() {
    if (this.loaded) return;

    try {
      // Configure audio mode
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
      });

      // Load all SFX
      const loadPromises = Object.entries(SOUND_FILES).map(async ([key, file]) => {
        try {
          const { sound } = await Audio.Sound.createAsync(file, { volume: 1.0 });
          this.sounds[key] = sound;
        } catch (err) {
          console.warn(`Failed to load sound: ${key}`, err);
        }
      });

      await Promise.all(loadPromises);
      this.loaded = true;
    } catch (err) {
      console.warn('SoundManager loadAll failed:', err);
    }
  }

  /**
   * Play a sound effect
   */
  async play(name) {
    if (!this.enabled || !this.sounds[name]) return;

    try {
      const sound = this.sounds[name];
      await sound.setPositionAsync(0);
      await sound.playAsync();
    } catch (err) {
      // Silently fail — sound is non-critical
    }
  }

  /**
   * Start ambient ocean music (loops)
   */
  async startAmbient() {
    if (!this.musicEnabled) return;

    try {
      if (this.ambient) {
        const status = await this.ambient.getStatusAsync();
        if (status.isPlaying) return; // already playing
        await this.ambient.playAsync();
        console.log('🌊 Ambient resumed');
        return;
      }

      const { sound } = await Audio.Sound.createAsync(AMBIENT_FILE, {
        isLooping: true,
        volume: 0.5,
      });
      this.ambient = sound;
      await sound.playAsync();
      console.log('🌊 Ambient music started');
    } catch (err) {
      console.error('🌊 Ambient music failed:', err);
    }
  }

  /**
   * Stop ambient music
   */
  async stopAmbient() {
    if (this.ambient) {
      try {
        await this.ambient.stopAsync();
      } catch (err) {
        // ignore
      }
    }
  }

  /**
   * Pause ambient music
   */
  async pauseAmbient() {
    if (this.ambient) {
      try {
        await this.ambient.pauseAsync();
      } catch (err) {
        // ignore
      }
    }
  }

  /**
   * Set ambient volume (0-1)
   */
  async setAmbientVolume(vol) {
    this.musicVolume = vol;
    if (this.ambient) {
      try {
        await this.ambient.setVolumeAsync(vol);
      } catch (err) {
        // ignore
      }
    }
  }

  /**
   * Toggle sound effects
   */
  toggleSFX() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  /**
   * Toggle music
   */
  async toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (!this.musicEnabled) {
      await this.stopAmbient();
    } else {
      await this.startAmbient();
    }
    return this.musicEnabled;
  }

  /**
   * Unload all sounds (cleanup)
   */
  async unloadAll() {
    try {
      for (const sound of Object.values(this.sounds)) {
        await sound.unloadAsync();
      }
      if (this.ambient) {
        await this.ambient.unloadAsync();
        this.ambient = null;
      }
      this.sounds = {};
      this.loaded = false;
    } catch (err) {
      // ignore cleanup errors
    }
  }
}

// Singleton
const soundManager = new SoundManager();
export default soundManager;
