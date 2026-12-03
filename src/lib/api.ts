
export const API_BASE = 'https://moonshid.com/api';

export const SITE_URL = 'https://moonshid.com/';

export const SEARCH_API_URL = `${SITE_URL}search-api.php`;

export type Singer = {
  id: number;
  name: string;
  image: string | null;
};

export type Song = {
  id: number;
  title: string;
  audio: string | null;
  cover: string | null;
  singer: {
    id: number;
    name: string;
  };
};

export type HomeData = {
  songs: Song[];
  singers: Singer[];
  stats: {
    songs: number;
    singers: number;
  };
};

export type SearchResult = {
  type: 'song' | 'singer' | 'album';
  icon: string;
  icon_color: string;
  title: string;
  subtitle: string;
  image: string | null;
  url: string;
  badge: string;
};

type SearchResponse = {
  success: boolean;
  results: SearchResult[];
};

// دریافت اطلاعات صفحه اصلی
export async function fetchHome(
  signal?: AbortSignal
): Promise<HomeData> {
  const response = await fetch(`${API_BASE}/home.php`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Home API Error: ${response.status}`);
  }

  return response.json();
}

// جست‌وجوی آهنگ، خواننده و آلبوم
export async function searchContent(
  query: string,
  signal?: AbortSignal
): Promise<SearchResult[]> {
  const searchTerm = query.trim();

  if (searchTerm.length < 2) {
    return [];
  }

  const response = await fetch(
    `${SEARCH_API_URL}?q=${encodeURIComponent(searchTerm)}`,
    {
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(`Search API Error: ${response.status}`);
  }

  const data: SearchResponse = await response.json();

  if (!data.success || !Array.isArray(data.results)) {
    return [];
  }

  return data.results;
}
