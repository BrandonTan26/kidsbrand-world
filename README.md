# KIDSBRAND WORLD

Platform belajar bahasa Inggris interaktif untuk anak usia 3–12 tahun berbasis **React Native + Expo + TypeScript**.

## Status Tahap
- [x] Tahap 1: Setup Project, Tema, Types, & Bootstrap App
- [x] Tahap 2: Audio Service (TTS US/UK), Storage Multi-Profil, XP/Level & Onboarding
- [x] Tahap 3: Navigasi Bottom Tab, Dashboard Anak & Dashboard Orang Tua (PIN)
- [x] Tahap 4: 6 Modul Belajar Interaktif (Alphabet, Vocabulary, Listening, Speaking, Grammar, Reading)
- [x] Tahap 5: 15 Game Edukatif Interaktif + Skor, Bintang, XP & Timer
- [x] Tahap 6: Build APK Release Otomatis (GitHub Actions) & Dokumentasi

## Fitur Utama
- **Multi-Profil & Kurikulum Adaptif:** Usia 3–4, 5–6, 7–8, 9–10, dan 11–12 tahun.
- **Audio TTS Natural:** Dukungan aksen **American (`en-US`)** & **British (`en-GB`)** dengan fallback otomatis.
- **6 Modul Belajar:** Alphabet A–Z, Vocabulary (15 kategori), Listening, Speaking, Grammar, Reading Stories.
- **15 Mini Game:** Guess the Picture, Guess the Word, Listen & Choose, Missing Letters, Word Puzzle, Match the Words, Memory Card, English Riddles, Animal Quiz, Color Challenge, Number Challenge, Sentence Builder, Speed Quiz, Daily Challenge, Treasure Hunt.
- **Dashboard Anak & Orang Tua:** Progress XP/Level, Streak 7 hari, Badge, riwayat belajar, pengaturan suara/batas waktu, dan kunci PIN (default: `1234`).

## Cara Download APK dari GitHub Actions
1. Buka tab **Actions** di repository ini.
2. Pilih workflow **Build Android APK - KIDSBRAND WORLD**.
3. Klik hasil run terbaru yang berstatus hijau (Success).
4. Di bagian **Artifacts**, klik **KIDSBRAND-WORLD-release-apk** untuk mengunduh ZIP berisi `app-release.apk`.
5. Ekstrak ZIP, lalu instal `app-release.apk` di perangkat Android.

## Panduan Update Aplikasi
1. Naikkan `version` (contoh: `1.0.1`) dan `android.versionCode` (contoh: `2`) di file `app.json`.
2. Commit perubahan ke branch `main`.
3. GitHub Actions otomatis membuat APK versi terbaru di tab **Actions**.
