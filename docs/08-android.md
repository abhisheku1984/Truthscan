# TruthScan — Android Build Instructions

TruthScan ships as a **Capacitor 6** project: the exact same responsive web build running in a native Android shell with native camera access (barcode scanning).

## Project status in this repository

- `web/android/` — full Android Gradle project, **generated and synced** (`npx cap add android`, `npx cap sync android`).
- `web/capacitor.config.ts` — app id `in.truthscan.app`, app name "TruthScan", webDir `dist`.
- Camera permission is required for the barcode scanner; the web app requests it at scan time (runtime permission flow handled by the WebView + Capacitor).

## Prerequisites (on a machine with the Android toolchain)

- Android Studio (or SDK command-line tools) with **API level 34+** platform + build-tools
- JDK 17
- Node 20+

## Build a debug APK

```bash
npm install
npm run build -w web          # produces web/dist
cd web
npx cap sync android          # copies web assets into the Android project
cd android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Install on a device: `adb install app/build/outputs/apk/debug/app-debug.apk`.

## Release build (for Play Store later)

1. Generate a signing key: `keytool -genkey -v -keystore truthscan.keystore -alias truthscan -keyalg RSA -keysize 2048 -validity 10000`
2. Configure `android/app/build.gradle` signingConfigs with the keystore (never commit the keystore or its passwords).
3. `./gradlew bundleRelease` → `.aab` for Play Console (one-time $25 developer fee — a paid decision for the product owner).

## API connectivity from the device

The packaged app must reach the TruthScan API over HTTPS:

- **Production:** set the API base in `web/src/lib/api.ts` (currently relative `/api` — deploy the web+API on one origin and no change is needed; Capacitor's `server.url` can also point at the deployed site).
- **Local development with a device/emulator:** edit `web/capacitor.config.ts`:
  ```ts
  server: { url: 'http://<your-LAN-IP>:8080', cleartext: true }
  ```
  then `npx cap sync android` again.

## Feature parity notes

| Feature | Android behaviour |
|---|---|
| Barcode scanning | Native camera via WebView + @zxing (works offline once the app is loaded) |
| OCR photo upload | Uses the camera/gallery picker; Tesseract.js runs in the WebView (needs internet on first use for language data) |
| Accounts, saved products, admin | Full parity via the API |
| Quantum Lab | Read-only results view; runs are executed server-side/CLI, not on-device |

## Why Capacitor (not Flutter/React Native)

One codebase, one design system, instant parity between web and Android — at ₹0 additional cost and no second team. If TruthScan later needs heavy native features (background ML, offline sync), a Kotlin multiplatform shell can wrap the same API without touching the backend.
