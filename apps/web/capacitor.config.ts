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
    },
    LocalNotifications: {
      // White G for the status bar (res/drawable-*/ic_stat_notify.png), tinted navy in the notification
      smallIcon: 'ic_stat_notify',
      iconColor: '#0a1f44'
    }
  }
};

export default config;
