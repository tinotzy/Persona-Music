import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.personamusic.app',
  appName: 'Persona-Music',
  webDir: 'public',
  server: {
    // The app shell is hosted by the connected Vercel deployment; API and playback remain on the existing web backend.
    url: 'https://persona-music-git-arena-bcb9acbb-persona-music-zahfiraf631-7131.vercel.app',
    cleartext: false,
    allowNavigation: ['*.vercel.app'],
  },
  ios: {
    contentInset: 'automatic',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
