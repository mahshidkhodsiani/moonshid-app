
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import SearchBar from '../components/SearchBar';
import { fetchHome, type HomeData, type Singer, type Song } from '../lib/api';

const SITE_URL = 'https://moonshid.com/';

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

  const loadHome = useCallback(async () => {
    try {
      setError(null);

      const data = await fetchHome();

      setHomeData(data);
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

  const renderSong = (song: Song) => {
    const coverUrl = getImageUrl(song.cover);

    return (
      <View key={song.id} style={styles.songCard}>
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
      </View>
    );
  };

  const renderSinger = (singer: Singer) => {
    const imageUrl = getImageUrl(singer.image);

    return (
      <View key={singer.id} style={styles.singerItem}>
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
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0d1b27"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#37d6c0"
            colors={['#37d6c0']}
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

          <View style={styles.headerIcon}>
            <Text style={styles.headerIconText}>♫</Text>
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
            <ActivityIndicator size="large" color="#37d6c0" />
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
                <View style={styles.songsList}>
                  {homeData.songs.map(renderSong)}
                </View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1b27',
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
    color: '#8295a5',
    fontSize: 12,
    marginTop: 3,
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#172c3b',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#294252',
  },

  headerIconText: {
    color: '#37d6c0',
    fontSize: 25,
  },

  hero: {
    marginHorizontal: 16,
    padding: 22,
    paddingTop: 27,
    borderRadius: 23,
    backgroundColor: '#172b3b',
    borderWidth: 1,
    borderColor: '#294252',
  },

  heroEyebrow: {
    color: '#37d6c0',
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
    color: '#a4b4c0',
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
    backgroundColor: '#142634',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#233d4d',
    alignItems: 'center',
  },

  statCard: {
    flex: 1,
    alignItems: 'center',
  },

  statNumber: {
    color: '#37d6c0',
    fontSize: 23,
    fontWeight: '800',
  },

  statLabel: {
    color: '#a4b4c0',
    fontSize: 12,
    marginTop: 5,
  },

  statDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#294252',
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
    color: '#8295a5',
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
    backgroundColor: '#233b4b',
    borderWidth: 2,
    borderColor: '#37d6c0',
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
    backgroundColor: '#142634',
    padding: 11,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#233d4d',
  },

  songCover: {
    width: 57,
    height: 57,
    borderRadius: 11,
    backgroundColor: '#233b4b',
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
    color: '#8295a5',
    fontSize: 11,
    marginTop: 7,
    textAlign: 'right',
  },

  playIcon: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: '#193d43',
    alignItems: 'center',
    justifyContent: 'center',
  },

  playIconText: {
    color: '#37d6c0',
    fontSize: 13,
  },

  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  placeholderIcon: {
    color: '#37d6c0',
    fontSize: 25,
  },

  emptyText: {
    color: '#8295a5',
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
    color: '#a4b4c0',
    fontSize: 13,
  },

  errorText: {
    color: '#ff9a8b',
    fontSize: 13,
  },

  retryText: {
    color: '#37d6c0',
    fontSize: 13,
    fontWeight: '700',
    padding: 8,
  },

  footer: {
    marginTop: 40,
    paddingVertical: 28,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#233d4d',
  },

  footerLogo: {
    color: '#37d6c0',
    fontSize: 22,
    fontWeight: '800',
  },

  footerText: {
    color: '#8295a5',
    fontSize: 11,
    marginTop: 8,
  },

  footerCopyright: {
    color: '#526979',
    fontSize: 10,
    marginTop: 15,
  },
});
