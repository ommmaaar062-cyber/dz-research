# DZ RESEARCH — Android app (APK)

Native Android WebView wrapper around the DZ RESEARCH web app.
The web build is bundled into `app/src/main/assets/www/` (copied by the
build workflow, or locally before building) and served through AndroidX
WebViewAssetLoader at https://appassets.androidplatform.net/assets/www/
(file:// blocks ES modules/dynamic imports in WebView).
Works offline for creating/editing/exporting researches; INTERNET is used
for live references (Crossref/OpenAlex) and external links.
Researches are saved in the WebView localStorage on the device.
DOCX/PDF/JSON exports are saved to the phone Downloads folder through a
small JS bridge (`DzAndroid.saveFile`). No splash screen.

- applicationId: `com.ommmaaar.dzresearch`
- versionName: `1.3.1` (versionCode 1), minSdk 24, targetSdk/compileSdk 34
- Built in GitHub Actions (`.github/workflows/build-apk.yml`): Node 20 web
  build with `VITE_BASE=./`, JDK 17, Gradle 8.7, Android Gradle Plugin
  8.5.2, `assembleDebug` (debug-signed, installable directly).
- Published as a GitHub Release asset:
  https://github.com/ommmaaar062-cyber/dz-research/releases/download/v1.3.1-android/dz-research.apk

Install on the phone: download the APK, open it, and allow
"Install unknown apps" for the browser if Android asks.
