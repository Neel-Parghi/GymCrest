import type { CapacitorConfig } from '@capacitor/cli';

// Android app shell around the Angular build. The APK is built by .github/workflows/android.yml.
const config: CapacitorConfig = {
  appId: 'com.gymcrest.app',
  appName: 'GymCrest',
  webDir: 'dist/web/browser',
  // Shown behind the web view while it loads, matches the splash in index.html
  backgroundColor: '#0a1f44',
  plugins: {
    SystemBars: {
      // Pads the web view below the status bar / above the nav bar, so headers aren't hidden under them
      insetsHandling: 'native',
      // Light icons on the dark brand background
      style: 'DARK'
    }
  }
};

export default config;
