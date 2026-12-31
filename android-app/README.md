# DZ RESEARCH — Android app (APK)

Native Android WebView wrapper (no AndroidX) loading the live app at
https://ommmaaar062-cyber.github.io/dz-research/ — always the newest
version; INTERNET required. Researches are saved in WebView
localStorage. DOCX/PDF/JSON exports are saved to Downloads through the
`DzAndroid.saveFile` JS bridge (MediaStore on Android 10+, public
Downloads with runtime permission on Android 6–9, app folder fallback).
File chooser for logo/JSON import, Arabic error page with retry,
back-button navigation, pinch zoom, hardware acceleration. No splash.

Compatibility: **Android 5.0 (API 21) and newer**, targetSdk 34, all
screen sizes and densities (legacy PNG launcher icons mdpi–xxxhdpi +
adaptive icons on API 26+). Every API newer than 21 is guarded.
Older Android versions are not supported because their WebView cannot
run the modern web app reliably.

- applicationId: `com.ommmaaar.dzresearch`
- versionName: `1.5.0` (versionCode 3), minSdk 21, targetSdk 34
- Icons: `python3 generate-icons.py` (Pillow) regenerates the PNGs.
- Published as a GitHub Release asset:
  https://github.com/ommmaaar062-cyber/dz-research/releases/download/v1.5.0-android/dz-research.apk

Install: download the APK, open it, allow "Install unknown apps" if
asked. If updating from v1.4.0 or older, delete the old app first
(signing key changed), then install the new one.
