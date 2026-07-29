# Resonate

Resonate is an original, native Android music-listening app built with React Native and Expo. It has a polished Spotify-inspired interaction model without copying Spotify branding, code, or commercial music.

## Included features

- Real audio streaming from a legal public demo catalog
- Home recommendations, daily mixes, releases, artist and album views
- Instant search by song, artist, album, or genre
- Liked songs, listening history, playlists, and a filterable library
- Create/delete playlists and add songs from contextual menus
- Full-screen player with seeking, shuffle, repeat, queue, lyrics, and song radio actions
- Android background playback and lock-screen metadata/controls
- Offline downloads stored in the app's private Android storage
- Sleep timer, share sheet, data saver and playback preferences
- Persistent preferences through app restarts
- Dark, responsive, Android-first visual design

## Audio and catalog policy

This repository deliberately does **not** scrape, bypass access controls, or redistribute commercial music. The catalog metadata and artwork are original demo content. Audio uses the public [SoundHelix audio examples](https://www.soundhelix.com/audio-examples), streamed from their source and credited in-app.

For a production app, replace `src/data/catalog.ts` with a properly licensed catalog/API and add your backend, user authentication, sync, recommendations, and rights-management rules.

## Run locally

Requirements: Node.js 22+, Android Studio/SDK, and JDK 17+.

```bash
npm install
npm run typecheck
npm run android
```

Generate the native Android project with:

```bash
npm run prebuild -- --platform android
```

Then build an APK:

```bash
cd android
./gradlew assembleRelease
```

The resulting APK is at `android/app/build/outputs/apk/release/app-release.apk`.

If you do not have the Android toolchain installed, the included `eas.json` can build an installable APK in Expo's Android build service:

```bash
npx eas-cli build --platform android --profile preview
```

## Project structure

- `App.tsx` — app shell, navigation, and modal orchestration
- `src/context/PlayerContext.tsx` — audio engine, queue, downloads, persistence, playlists
- `src/screens/` — home, search, library, detail, player, settings, onboarding
- `src/components/` — reusable player, navigation, track and modal UI
- `src/data/catalog.ts` — demo catalog

## Checks

```bash
npm run typecheck
npm run lint
npx expo export --platform android
```
