# Carteirinha Demo (Android)

App Expo/React Native com 2 abas (Carteirinha / Configurações), upload de logotipo PNG e foto,
armazenamento local persistente (AsyncStorage) e faixa fixa "DEMONSTRATIVO — SEM VALIDADE OFICIAL".

## Gerar o APK debug
**GitHub Actions (mais simples):** suba a pasta para um repositório; o workflow `.github/workflows/build-apk.yml`
gera o artefato `carteirinha-demo-debug-apk` (aba Actions).

**Localmente (Android Studio/SDK + JDK 17):**
    npm install
    npx expo prebuild --platform android
    cd android && ./gradlew assembleDebug
APK: android/app/build/outputs/apk/debug/app-debug.apk

**EAS:** `npx eas-cli build -p android --profile preview`
