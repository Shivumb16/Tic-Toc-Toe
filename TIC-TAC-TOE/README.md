# TIC TAC TOE – Ultimate Gaming App (Web + Android Mobile)

A unified, cross-platform Tic-Tac-Toe gaming suite built with **HTML5 / CSS3 / JavaScript** for Web browsers and **React Native + Expo** for Android mobile devices.

---

## 1. Running the Web Version (VS Code + Live Server)

1. Open the `TIC-TAC-TOE` folder in **Visual Studio Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`) from the VS Code Extensions Marketplace.
3. Open `web/index.html` in the VS Code Explorer.
4. Click **Go Live** in the bottom-right status bar (or right-click `web/index.html` → **Open with Live Server**).
5. Your browser (Chrome, Edge, Firefox, or Safari) opens at `http://127.0.0.1:5500/web/index.html`.
6. To test mobile browser responsiveness in Chrome/Edge, press `F12` → click **Toggle Device Toolbar** (`Ctrl+Shift+M`).

---

## 2. Running the Mobile Version (Expo)

### Prerequisites
- **Node.js 20+ LTS**
- **Expo Go** on Android (from Google Play Store) or **Android Studio** with an Android Emulator.

### Steps
```bash
cd TIC-TAC-TOE/mobile
npm install
npx expo start
```
> `npm install` runs `node generate-assets.js` automatically to generate `assets/icon.png`, `assets/adaptive-icon.png`, `assets/splash-icon.png`, and the 5 `.wav` sound files.

---

## 3. Testing the Android Application

- **Physical Android Device**: Connect your PC and phone to the same Wi-Fi network, run `npx expo start`, and scan the QR code with **Expo Go**. (Use `npx expo start --tunnel` if your Wi-Fi blocks local connections.)
- **Android Emulator**: Start an Android Virtual Device in Android Studio, then press `a` in the Expo terminal or run `npx expo start --android`.

---

## 4. Building an Android APK (EAS Build)

1. Install EAS CLI and sign in:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Configure EAS inside `TIC-TAC-TOE/mobile`:
   ```bash
   eas build:configure
   ```
3. Ensure `eas.json` contains a `preview` profile with `"android": { "buildType": "apk" }`:
   ```json
   {
     "cli": { "version": ">= 14.0.0" },
     "build": {
       "preview": {
         "android": { "buildType": "apk" }
       },
       "production": {}
     }
   }
   ```
4. Build the APK:
   ```bash
   eas build -p android --profile preview
   ```
5. Download the `.apk` from the generated link and install it on your Android device.

---

## 5. Troubleshooting

- **Missing assets (`icon.png` or `.wav` files)**: Run `npm run setup-assets` inside `TIC-TAC-TOE/mobile/`.
- **Expo Go cannot connect**: Ensure same Wi-Fi network or run `npx expo start --tunnel`.
- **Metro cache issues**: Run `npx expo start -c`.
- **Browser audio silent on first tap**: Web Audio unlocks on the first user click/tap automatically.
