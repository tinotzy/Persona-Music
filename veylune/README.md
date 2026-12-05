# Persona-Music

Persona-Music is a Next.js music streaming PWA by **TinoXD & MkdirCup**.

## Android app shell

The repository includes a Capacitor Android project wrapping the deployed Persona-Music web experience while keeping the existing API, playback, library, and PWA architecture.

### Build / open Android project

```bash
npm install
npx cap sync android
npx cap open android
```

Android builds require Android Studio and the Android SDK. Generate a debug APK or signed Android App Bundle (`.aab`) from Android Studio. This checkout prepares native project sources; it does not create a signed APK/AAB or submit the app to Google Play.

The Capacitor configuration currently points to the connected Vercel branch deployment. Before store release, change `server.url` in `capacitor.config.ts` to the final stable production URL and ensure that URL is publicly accessible over HTTPS. The current branch preview is not a suitable permanent production endpoint.

### Web development

```bash
npm run dev
npm run typecheck
npm run build
```
