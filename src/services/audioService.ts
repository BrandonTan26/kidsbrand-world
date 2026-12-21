import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { AccentType } from '../types';

export interface SpeakOptions {
  accent?: AccentType;
  volume?: number;
  rate?: number;
  pitch?: number;
  onDone?: () => void;
  onError?: (message: string) => void;
}

let lastSpokenText = '';
let lastSpokenOptions: SpeakOptions = {};

export function stopSpeech(): void {
  try {
    Speech.stop();
  } catch {
    // Abaikaan jika TTS tidak aktif
  }
}

export async function isEnglishVoiceAvailable(): Promise<boolean> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (!voices || voices.length === 0) return true; // beberapa Android mengembalikan array kosong meski TTS aktif
    return voices.some((v) => v.language.toLowerCase().startsWith('en'));
  } catch {
    return true;
  }
}

export function speakEnglish(text: string, options: SpeakOptions = {}): void {
  const cleanText = text.trim();
  if (!cleanText) return;

  lastSpokenText = cleanText;
  lastSpokenOptions = options;

  const accent: AccentType = options.accent ?? 'en-US';
  const volume = Math.min(1, Math.max(0.1, options.volume ?? 1));
  const rate = options.rate ?? 0.9;
  const pitch = options.pitch ?? 1.05;

  stopSpeech();

  try {
    Speech.speak(cleanText, {
      language: accent,
      volume,
      rate,
      pitch,
      onDone: () => {
        options.onDone?.();
      },
      onError: () => {
        // Fallback otomatis ke aksen 'en' umum jika en-US / en-GB tidak tersedia
        try {
          Speech.speak(cleanText, {
            language: 'en',
            volume,
            rate,
            pitch,
            onDone: () => options.onDone?.(),
            onError: () => {
              options.onError?.('Suara bahasa Inggris belum tersedia di perangkat. Cek pengaturan Text-to-Speech Android.');
            },
          });
        } catch {
          options.onError?.('Gagal memutar suara. Pastikan fitur TTS Android aktif.');
        }
      },
    });
  } catch {
    options.onError?.('Gagal memutar suara. Pastikan volume media menyala.');
  }
}

export function repeatLastSpeech(): void {
  if (lastSpokenText) {
    speakEnglish(lastSpokenText, lastSpokenOptions);
  }
}

export async function playCorrectFeedback(enabled = true): Promise<void> {
  if (!enabled) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Lewati jika perangkat tidak mendukung haptic
  }
}

export async function playWrongFeedback(enabled = true): Promise<void> {
  if (!enabled) return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {
    // Lewati jika perangkat tidak mendukung haptic
  }
}

export async function playTapFeedback(enabled = true): Promise<void> {
  if (!enabled) return;
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Lewati jika perangkat tidak mendukung haptic
  }
}
