import { LinearGradient } from 'expo-linear-gradient';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import SearchBar from '../components/SearchBar';
import { fetchHome, fetchLatestSongs, type HomeData, type Singer, type Song } from '../lib/api';
import { useMoonshidPlayer } from '../components/AudioPlayerProvider';

const SITE_URL = 'https://moonshid.com/';
const SONGS_PER_PAGE = 20;
const MAX_LATEST_SONGS = 100;

function getImageUrl(path: string | null) {
  if (!path) return null;

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
}

export default function HomeScreen() {
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [songsPage, setSongsPage] = useState(1);
  const { playSong } = useMoonshidPlayer();

  const loadHome = useCallback(async () => {
    try {
      setError(null);

      const [data, latestSongs] = await Promise.all([
        fetchHome(),
        fetchLatestSongs(),
      ]);

      setHomeData({ ...data, songs: latestSongs.slice(0, MAX_LATEST_SONGS) });
      setSongsPage(1);
    } catch (err) {
      console.error('Home API error:', err);
      setError('دریافت اطلاعات با مشکل مواجه شد.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  const onRefresh = () => {
    setRefreshing(true);
    loadHome();
  };

  const totalSongPages = Math.max(
    1,
    Math.ceil((homeData?.songs.length ?? 0) / SONGS_PER_PAGE)
  );

  const visibleSongs = useMemo(() => {
    const songs = homeData?.songs ?? [];
    const start = (songsPage - 1) * SONGS_PER_PAGE;
    return songs.slice(start, start + SONGS_PER_PAGE);
  }, [homeData?.songs, songsPage]);

  const changeSongsPage = (page: number) => {
    if (page < 1 || page > totalSongPages) return;
    setSongsPage(page);
  };

  const renderSong = (song: Song) => {
    const coverUrl = getImageUrl(song.cover);

    return (
      <Pressable
        key={song.id}
        style={styles.songCard}
        onPress={() => playSong(song, homeData?.songs ?? [song])}
      >
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={styles.songCover}
          />
        ) : (
          <View style={[styles.songCover, styles.imagePlaceholder]}>
            <Text style={styles.placeholderIcon}>♫</Text>
          </View>
        )}

        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {song.title}
          </Text>

          <Text style={styles.songSinger} numberOfLines={1}>
            {song.singer?.name ?? 'خواننده نامشخص'}
          </Text>
        </View>

        <View style={styles.playIcon}>
          <Text style={styles.playIconText}>▶</Text>
        </View>
      </Pressable>
    );
  };

  const renderSinger = (singer: Singer) => {
    const imageUrl = getImageUrl(singer.image);

    return (
      <Pressable
        key={singer.id}
        style={styles.singerItem}
        onPress={() => router.push({ pathname: '/singer/[id]', params: { id: String(singer.id), name: singer.name, image: singer.image ?? '' } })}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.singerImage}
          />
        ) : (
          <View style={[styles.singerImage, styles.imagePlaceholder]}>
            <Text style={styles.placeholderIcon}>♪</Text>
          </View>
        )}

        <Text style={styles.singerName} numberOfLines={1}>
          {singer.name}
        </Text>
      </Pressable>
    );
  };

  return (
    <LinearGradient colors={['#0f172a', '#1e293b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0f172a"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#22c55e"
            colors={['#22c55e']}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>moonshid</Text>
            <Text style={styles.headerSubtitle}>
              دنیای موسیقی و خاطره‌ها
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              style={styles.singersNavButton}
              onPress={() => router.push('/singers')}
            >
              <Text style={styles.singersNavText}>خواننده‌ها</Text>
            </Pressable>
            <View style={styles.headerIcon}>
              <Text style={styles.headerIconText}>♫</Text>
            </View>
          </View>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>
            به دنیای مونشید خوش آمدید
          </Text>

          <Text style={styles.heroTitle}>
            خاطره‌هایت را
            {'\n'}
            دوباره زندگی کن
          </Text>

          <Text style={styles.heroDescription}>
            آهنگ‌ها و خواننده‌های خاطره‌انگیز را در مونشید پیدا کن.
          </Text>

          <View style={styles.searchContainer}>
            <SearchBar placeholder="جست‌وجوی آهنگ، خواننده یا آلبوم..." />
          </View>
        </View>

        {/* Loading */}
        {loading && !homeData && (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color="#22c55e" />
            <Text style={styles.stateText}>
              در حال دریافت اطلاعات...
            </Text>
          </View>
        )}

        {/* Error */}
        {error && !homeData && (
          <View style={styles.stateContainer}>
            <Text style={styles.errorText}>{error}</Text>

            <Text style={styles.retryText} onPress={loadHome}>
              تلاش مجدد
            </Text>
          </View>
        )}

        {/* Home content */}
        {homeData && (
          <>
            {/* Statistics */}
            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {homeData.stats.songs.toLocaleString('fa-IR')}
                </Text>
                <Text style={styles.statLabel}>آهنگ</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {homeData.stats.singers.toLocaleString('fa-IR')}
                </Text>
                <Text style={styles.statLabel}>خواننده</Text>
              </View>
            </View>

            {/* Singers */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>خواننده‌ها</Text>
                <Text style={styles.sectionSubtitle}>
                  چهره‌های ماندگار موسیقی
                </Text>
              </View>

              {homeData.singers.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.singersList}
                >
                  {homeData.singers.map(renderSinger)}
                </ScrollView>
              ) : (
                <Text style={styles.emptyText}>
                  خواننده‌ای برای نمایش وجود ندارد.
                </Text>
              )}
            </View>

            {/* Songs */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>آهنگ‌ها</Text>
                <Text style={styles.sectionSubtitle}>
                  موسیقی‌هایی برای تمام خاطره‌ها
                </Text>
              </View>

              {homeData.songs.length > 0 ? (
                <>
                  <View style={styles.songsList}>
                    {visibleSongs.map(renderSong)}
                  </View>

                  <View style={styles.pagination}>
                    <Pressable
                      style={[styles.pageArrow, songsPage === 1 && styles.pageDisabled]}
                      disabled={songsPage === 1}
                      onPress={() => changeSongsPage(songsPage - 1)}
                    >
                      <Text style={styles.pageArrowText}>بعدی</Text>
                    </Pressable>

                    <View style={styles.pageNumbers}>
                      {Array.from({ length: totalSongPages }, (_, index) => index + 1).map((page) => (
                        <Pressable
                          key={page}
                          onPress={() => changeSongsPage(page)}
                          style={[styles.pageNumber, songsPage === page && styles.pageNumberActive]}
                        >
                          <Text style={[styles.pageNumberText, songsPage === page && styles.pageNumberTextActive]}>
                            {page.toLocaleString('fa-IR')}
                          </Text>
                        </Pressable>
                      ))}
                    </View>

                    <Pressable
                      style={[styles.pageArrow, songsPage === totalSongPages && styles.pageDisabled]}
                      disabled={songsPage === totalSongPages}
                      onPress={() => changeSongsPage(songsPage + 1)}
                    >
                      <Text style={styles.pageArrowText}>قبلی</Text>
                    </Pressable>
                  </View>

                  <Text style={styles.paginationCaption}>
                    نمایش {(Math.min((songsPage - 1) * SONGS_PER_PAGE + 1, homeData.songs.length)).toLocaleString('fa-IR')}
                    {' تا '}
                    {(Math.min(songsPage * SONGS_PER_PAGE, homeData.songs.length)).toLocaleString('fa-IR')}
                    {' از '}
                    {homeData.songs.length.toLocaleString('fa-IR')} آهنگ آخر
                  </Text>
                </>
              ) : (
                <Text style={styles.emptyText}>
                  آهنگی برای نمایش وجود ندارد.
                </Text>
              )}
            </View>
          </>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>moonshid</Text>
          <Text style={styles.footerText}>
            ساخته شده برای زنده نگه داشتن خاطره‌ها
          </Text>
          <Text style={styles.footerCopyright}>
            © Moonshid
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  header: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  logo: {
    color: '#ffffff',
    fontSize: 27,
    fontWeight: '800',
    letterSpacing: 1,
  },

  headerSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 3,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  singersNavButton: {
    backgroundColor: '#14532d',
    borderColor: 'rgba(34,197,94,0.28)',
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 13,
  },

  singersNavText: {
    color: '#22c55e',
    fontSize: 12,
    fontWeight: '800',
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },

  headerIconText: {
    color: '#22c55e',
    fontSize: 25,
  },

  hero: {
    marginHorizontal: 16,
    padding: 22,
    paddingTop: 27,
    borderRadius: 23,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },

  heroEyebrow: {
    color: '#8b5cf6',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'right',
  },

  heroTitle: {
    color: '#ffffff',
    fontSize: 29,
    fontWeight: '800',
    lineHeight: 43,
    textAlign: 'right',
  },

  heroDescription: {
    color: '#cbd5e1',
    fontSize: 13,
    lineHeight: 23,
    marginTop: 12,
    textAlign: 'right',
  },

  searchContainer: {
    marginTop: 22,
  },

  statsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 18,
    backgroundColor: '#1e293b',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
  },

  statCard: {
    flex: 1,
    alignItems: 'center',
  },

  statNumber: {
    color: '#fbbf24',
    fontSize: 23,
    fontWeight: '800',
  },

  statLabel: {
    color: '#cbd5e1',
    fontSize: 12,
    marginTop: 5,
  },

  statDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#334155',
  },

  section: {
    marginTop: 30,
  },

  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 17,
    alignItems: 'flex-end',
  },

  sectionTitle: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 5,
  },

  singersList: {
    paddingHorizontal: 16,
    gap: 16,
  },

  singerItem: {
    width: 91,
    alignItems: 'center',
  },

  singerImage: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#1e293b',
    borderWidth: 2,
    borderColor: '#fbbf24',
  },

  singerName: {
    color: '#dce6ec',
    fontSize: 12,
    marginTop: 9,
    textAlign: 'center',
    width: '100%',
  },

  songsList: {
    paddingHorizontal: 16,
    gap: 11,
  },

  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 11,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#334155',
  },

  songCover: {
    width: 57,
    height: 57,
    borderRadius: 11,
    backgroundColor: '#1e293b',
  },

  songInfo: {
    flex: 1,
    marginHorizontal: 12,
    alignItems: 'flex-end',
  },

  songTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },

  songSinger: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 7,
    textAlign: 'right',
  },

  playIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: '#14532d',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playIconText: {
    color: '#22c55e',
    fontSize: 13,
  },

  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  placeholderIcon: {
    color: '#22c55e',
    fontSize: 25,
  },

  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    paddingVertical: 20,
    fontSize: 12,
  },

  stateContainer: {
    padding: 35,
    alignItems: 'center',
    gap: 13,
  },

  stateText: {
    color: '#cbd5e1',
    fontSize: 13,
  },

  errorText: {
    color: '#ff9a8b',
    fontSize: 13,
  },

  retryText: {
    color: '#22c55e',
    fontSize: 13,
    fontWeight: '700',
    padding: 8,
  },

  pagination: {
    marginTop: 22,
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 7,
  },

  pageNumbers: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  pageNumber: {
    width: 34,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pageNumberActive: {
    backgroundColor: '#14532d',
    borderColor: '#fbbf24',
  },

  pageNumberText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '700',
  },

  pageNumberTextActive: {
    color: '#22c55e',
  },

  pageArrow: {
    minWidth: 48,
    height: 36,
    paddingHorizontal: 9,
    borderRadius: 11,
    backgroundColor: '#14532d',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pageArrowText: {
    color: '#22c55e',
    fontSize: 11,
    fontWeight: '700',
  },

  pageDisabled: {
    opacity: 0.35,
  },

  paginationCaption: {
    color: '#94a3b8',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 12,
  },

  footer: {
    marginTop: 40,
    paddingVertical: 28,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },

  footerLogo: {
    color: '#22c55e',
    fontSize: 22,
    fontWeight: '800',
  },

  footerText: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 8,
  },

  footerCopyright: {
    color: '#526979',
    fontSize: 10,
    marginTop: 15,
  },
});
