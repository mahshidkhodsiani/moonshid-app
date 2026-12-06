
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
  id?: number;
  type: 'song' | 'singer' | 'album';
  icon: string;
  icon_color: string;
  title: string;
  subtitle: string;
  image: string | null;
  audio: string | null;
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


export type SingerPageData = {
  singer: Singer & { bio?: string | null; description?: string | null };
  songs: Song[];
};

export async function fetchSinger(
  singerId: number,
  signal?: AbortSignal
): Promise<SingerPageData> {
  const response = await fetch(`${SITE_URL}singer-api.php?id=${singerId}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Singer API Error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success || !data.singer) {
    throw new Error(data.message || 'خواننده پیدا نشد.');
  }

  return data as SingerPageData;
}


// دریافت ۱۰۰ آهنگ آخر برای صفحه اصلی اپ
export async function fetchLatestSongs(
  signal?: AbortSignal
): Promise<Song[]> {
  const response = await fetch(`${SITE_URL}latest-songs-api.php`, { signal });

  if (!response.ok) {
    throw new Error(`Latest Songs API Error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.songs)) {
    throw new Error(data.message || 'دریافت آهنگ‌های اخیر ناموفق بود.');
  }

  return data.songs as Song[];
}


export type SingersPageData = {
  success: boolean;
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
  singers: Singer[];
};

export async function fetchSingers(
  page: number,
  query: string,
  signal?: AbortSignal
): Promise<SingersPageData> {
  const params = new URLSearchParams({
    page: String(page),
    per_page: '20',
    q: query.trim(),
  });
  const response = await fetch(`${SITE_URL}singers-api.php?${params.toString()}`, { signal });
  if (!response.ok) throw new Error(`Singers API Error: ${response.status}`);
  const data = await response.json();
  if (!data.success || !Array.isArray(data.singers)) {
    throw new Error(data.message || 'دریافت خواننده‌ها ناموفق بود.');
  }
  return data as SingersPageData;
}
