# बचत — 365 Day Saving Challenge

A small mobile-first savings tracker. The theme follows the device's system dark/light setting.

## Files
- `index.html` — app structure
- `style.css` — responsive UI and automatic dark/light theme
- `app.js` — 365-number tracker, local storage, reminder UI and tone preview
- `assets/bachat-logo.png` — supplied logo
- `assets/warning-tone.mp3` — supplied warning audio
- `manifest.webmanifest`, `sw.js` — installable PWA shell

## Run locally
Open `index.html` in a browser. For service-worker/PWA testing, serve the folder through localhost or HTTPS (for example GitHub Pages).

## Publish with GitHub Pages
1. Create a new GitHub repository, e.g. `bachat-365`.
2. Upload all files and folders from this project (keep the `assets` folder).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select **main** and **/(root)**, then Save.
6. Wait for GitHub Pages to publish and open the provided HTTPS URL.
7. On Android Chrome, open the site menu and choose **Install app** or **Add to Home screen**.

## Make an Android package
For a simple installable app, publish it as a PWA first. To create a signed APK/AAB, use PWABuilder:
1. Open `https://www.pwabuilder.com/`.
2. Paste your GitHub Pages HTTPS URL and start the package check.
3. Fix any manifest/icon issues it reports.
4. Choose **Android** package and follow its signing/build flow.
5. Test the generated package on your own Android phone before sharing it.

## Important alarm limitation
This is a browser/PWA starter. The reminder checks run while the page is active; browser timers and audio are not guaranteed after Chrome is closed or when Android suspends the page. Notifications also require permission and HTTPS. For dependable 09:00, 14:00 and 20:00 locked-screen alarms with the supplied sound, the Android package needs native scheduled alarms/local notifications and the appropriate Android permissions. Do not treat this browser version as a guaranteed alarm clock.

## Saving data
Progress is stored in this browser's local storage on the device. Clearing browser/app data or using another browser/device can reset or separate progress. Export/backup is not included in this starter.
