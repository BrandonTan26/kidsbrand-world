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
let speechTimer: ReturnType<typeof setTimeout> | null = null;

export function stopSpeech(): void {
  if (speechTimer) {
    clearTimeout(speechTimer);
    speechTimer = null;
  }
  try {
    Speech.stop();
  } catch {
    // Abaikan jika TTS belum aktif
  }
}

export async function isEnglishVoiceAvailable(): Promise<boolean> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    if (!voices || voices.length === 0) return true;
    return voices.some((v) => v.language.toLowerCase().startsWith('en'));
  } catch {
    return true;
  }
}

function runSpeakWithFallback(
  text: string,
  accent: AccentType,
  volume: number,
  rate: number,
  pitch: number,
  onDone?: () => void,
  onError?: (message: string) => void
): void {
  const attempt = (lang?: string, next?: () => void) => {
    try {
      const speakConfig: Speech.SpeechOptions = {
        volume,
        rate,
        pitch,
        onDone: () => onDone?.(),
        onError: () => {
          if (next) {
            next();
          } else {
            onError?.(
              'Suara tidak bisa diputar. Pastikan volume media nyala & Google Speech Services aktif di pengaturan HP.'
            );
          }
        },
      };
      if (lang) speakConfig.language = lang;
      Speech.speak(text, speakConfig);
    } catch {
      if (next) {
        next();
      } else {
        onError?.('Gagal memulai suara perangkat.');
      }
    }
  };

  // Lapis 1: aksen pilihan -> Lapis 2: 'en' -> Lapis 3: default sistem
  attempt(accent, () => {
    attempt('en', () => {
      attempt(undefined);
    });
  });
}

export function speakEnglish(text: string, options: SpeakOptions = {}): void {
  const cleanText = text.replace(/[\n\r]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleanText) return;

  lastSpokenText = cleanText;
  lastSpokenOptions = options;

  const accent: AccentType = options.accent ?? 'en-US';
  const volume = Math.min(1, Math.max(0.2, options.volume ?? 1));
  const rate = options.rate ?? 0.88;
  const pitch = options.pitch ?? 1.02;

  stopSpeech();

  // Jeda 90ms wajib di Android agar stop() tidak membatalkan speak() berikutnya
  speechTimer = setTimeout(() => {
    runSpeakWithFallback(
      cleanText,
      accent,
      volume,
      rate,
      pitch,
      options.onDone,
      options.onError
    );
  }, 90);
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
