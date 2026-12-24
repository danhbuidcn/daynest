import type { ExpoConfig } from 'expo/config';

// version + versionCode: see docs/specs/sprint-1/design/build.md
const config: ExpoConfig = {
  name: 'Daynest',
  slug: 'daynest',
  scheme: 'daynest',
  version: '10.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: 'com.danhbuidcn.daynest',
    supportsTablet: false,
  },
  android: {
    package: 'com.danhbuidcn.daynest',
    versionCode: 16,
    adaptiveIcon: {
      backgroundColor: '#5BBE98',
      foregroundImage: './assets/android-icon-foreground.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // F3: exact reminder times when the OS allows it (otherwise Android may delay them a few minutes).
    permissions: ['android.permission.SCHEDULE_EXACT_ALARM'],
  },
  plugins: [
    './plugins/withReleaseSigning',
    './plugins/withArmOnly',
    'expo-router',
    'expo-font',
    'expo-mlkit-ocr',
    '@react-native-community/datetimepicker',
    ['expo-image-picker', { cameraPermission: 'Daynest uses the camera to take photos for expenses and notes.', photosPermission: false }],
    ['expo-speech-recognition', { microphonePermission: 'Daynest uses the microphone to enter expenses and notes by voice.', speechRecognitionPermission: 'Daynest uses speech recognition to turn what you say into text.' }],
    ['expo-notifications', { icon: './assets/android-icon-monochrome.png', color: '#5BBE98' }],
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 120,
        backgroundColor: '#FAF8F5',
        dark: { image: './assets/splash-icon.png', backgroundColor: '#17171B' },
      },
    ],
  ],
  experiments: { typedRoutes: true },
};

export default config;
