/**
 * The Android app is published as a GitHub Release by .github/workflows/android.yml
 * (push a tag like android-v1.2.0). The website links to the newest APK, and the app
 * checks the releases list on launch to offer updates.
 */
const REPO = 'Neel-Parghi/GymCrest';

export const ANDROID_APP = {
  tagPrefix: 'android-v',
  /** Always the APK of the newest release; the file name is fixed by the workflow */
  downloadUrl: `https://github.com/${REPO}/releases/latest/download/GymCrest.apk`,
  releasesApi: `https://api.github.com/repos/${REPO}/releases?per_page=10`
} as const;
