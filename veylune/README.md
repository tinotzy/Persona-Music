# Persona-Music

Persona-Music is a Next.js music streaming PWA by **TinoXD & MkdirCup**.

## Android and iOS app shells

The repository includes Capacitor Android and iOS projects, wrapping the deployed Persona-Music web experience while keeping the existing API, playback, library, and PWA architecture.

### Build / open native projects

```bash
npm install
npx cap sync
npx cap open android
npx cap open ios
```

- Android builds require Android Studio and the Android SDK. Generate a debug APK or signed Android App Bundle (`.aab`) from Android Studio.
- iOS builds require macOS, Xcode, an Apple Developer account for device distribution, and signing/provisioning. Open the iOS project on a Mac to build an archive.
- This checkout prepares native project sources; it does not create signed APK/AAB/IPA binaries or submit apps to Google Play / App Store.
- The Capacitor configuration currently points to the connected Vercel branch deployment. Before store release, change `server.url` in `capacitor.config.ts` to the final stable production URL and ensure that URL is publicly accessible over HTTPS. The current branch preview is not a suitable permanent production endpoint.

### Web development

```bash
npm run dev
npm run typecheck
npm run build
```
