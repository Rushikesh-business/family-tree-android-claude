# Family Tree Builder — Offline App Edition

100% offline-capable React + TypeScript app with Service Worker caching, client-side PDF & PNG export, and local profile photo support.

## Run & Build
```bash
npm install
npm run build
```

## Install as an Offline App (PWA)
Deploy the `dist/` folder (or push to Vercel/Netlify). Open it on Android/iOS/Desktop and tap **Add to Home Screen** / **Install App**—it will work completely offline.

## Package as a Native Android/iOS App (Capacitor)
To sell on Google Play or the App Store:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Family Tree Builder" "com.familytree.app" --web-dir dist
npm run build
npx cap add android
npx cap open android
```
