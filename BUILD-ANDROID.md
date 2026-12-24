# Get the APK

## Without installing anything (GitHub)
1. Create a GitHub repository and upload the CONTENTS of this folder, including the hidden `.github` folder.
2. Open the Actions tab, then "Build Android APK", and wait for it to finish.
3. Download the `family-tree-apk` artifact, unzip it and install `app-debug.apk` on your phone.

Each GitHub build is signed with a new debug key. Before installing a newer one, export a JSON backup,
because you must uninstall the old app and that deletes its data.

## With Android Studio
    npm install
    npm run build
    npx cap add android
    npx cap open android
