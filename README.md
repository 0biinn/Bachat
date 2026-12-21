# Bachat — Android APK build

This repository keeps the original GitHub Pages website at the repository root and also includes a Capacitor Android project configuration.

## Build the APK

1. Upload/commit all files and folders from this project to the root of the `0biinn/Bachat` GitHub repository. Keep the `.github` folder and its workflow file.
2. In GitHub, open **Actions** → **Build Bachat Android APK** → **Run workflow**.
3. When the workflow succeeds, open its run and download the **Bachat-debug-APK** artifact.
4. Extract the artifact ZIP; install `app-debug.apk` on your Android phone.

## Offline behavior

The HTML, CSS, JavaScript, and reminder audio are copied into `www/` and packaged inside the APK. The savings data continues to use browser `localStorage`, which is stored locally by the Android WebView. The app's main savings tracker can therefore open and work without internet after installation.

## Reminder limitation

The current reminder code is the original browser timer/notification implementation. It is not a dependable exact alarm when Android suspends or terminates the app. Native scheduled Android alarms/notifications are not implemented in this build. Do not rely on it as a guaranteed alarm until native alarm support is added and tested on the target phone.

## Notes

- The workflow builds a debug APK, not a Play Store release-signed APK.
- The existing web app files at the repository root are retained for GitHub Pages.
