export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  duration: number;
  audioUrl: string;
  source: "saavnx";
}

export interface ArtistItem { id: string; name: string; image: string }
export interface PlaylistItem { id: string; name: string; image: string; songCount?: number }

export interface UserPlaylist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface LyricLine { time: number | null; text: string }
export interface LyricsResult { synced: boolean; lines: LyricLine[] }

export type RepeatMode = "off" | "all" | "one";
export type AudioQuality = "low" | "medium" | "high";

export type ThemeName = "charcoal" | "black";

export interface Settings {
  theme: ThemeName;
  audioQuality: AudioQuality;
  reduceMotion: boolean;
  lowPerformance: boolean;
  autoplayNext: boolean;
}
