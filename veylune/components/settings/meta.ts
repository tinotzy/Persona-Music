export const SECTIONS = {
  appearance: { title: "Tampilan & tema" },
  player: { title: "Pemutar" },
  performance: { title: "Performa" },
  cache: { title: "Cache" },
  storage: { title: "Penyimpanan" },
  about: { title: "Tentang Persona-Music" },
} as const;
export type SectionId = keyof typeof SECTIONS;
export const APP_VERSION = "1.0.0";
