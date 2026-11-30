export const API_BASE = "https://moonshid.com/api";

export type Singer = { id: number; name: string; image: string | null };

export type Song = {
  id: number;
  title: string;
  audio: string | null;
  cover: string | null;
  singer: { id: number; name: string };
};

export type HomeData = {
  songs: Song[];
  singers: Singer[];
  stats: { songs: number; singers: number };
};

export async function fetchHome(signal?: AbortSignal): Promise<HomeData> {
  const res = await fetch(`${API_BASE}/home.php`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}