# Cara Membuat APK Android ArabicGo Otomatis via GitHub Actions

Proyek ini sudah dilengkapi:
- **Logo APK & Ikon Adaptif** (`resources/icon.png` dan `resources/android-res/mipmap-*`)
- **Splash Screen** (`resources/android-res/drawable/splash.png`)
- **Konfigurasi Capacitor** (`capacitor.config.json`)
- **Workflow GitHub Actions** (`.github/workflows/build-apk.yml`)
- **Dukungan PWA & Mode Offline** (`manifest.webmanifest`, service worker, dan tombol **Pasang Aplikasi**)

## Langkah Mengubah Jadi APK di GitHub

1. **Push / Sinkronkan proyek ini ke repositori GitHub Anda** (branch `main` atau `master`).
2. Buka repositori di GitHub → pilih tab **Actions**.
3. Workflow **Build Android APK (ArabicGo)** akan berjalan otomatis (atau klik **Run workflow** secara manual).
4. Setelah selesai (status centang hijau), buka hasil workflow tersebut → gulir ke bagian **Artifacts** → unduh **`ArabicGo-APK`** lalu ekstrak file **`ArabicGo-debug.apk`**.
5. Pasang `ArabicGo-debug.apk` langsung di HP Android Anda.

> **Tips:** Jika ingin membuat halaman rilis otomatis di GitHub Releases, cukup buat tag versi (misalnya `v1.0.0`):
> ```bash
> git tag v1.0.0
> git push origin v1.0.0
> ```
