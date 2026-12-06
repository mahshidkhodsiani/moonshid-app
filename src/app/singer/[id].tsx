import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { fetchSinger, SITE_URL, type SingerPageData, type Song } from '../../lib/api';
import { useMoonshidPlayer } from '../../components/AudioPlayerProvider';

function getImageUrl(path?: string | null) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
}

export default function SingerScreen() {
  const { id, name, image } = useLocalSearchParams<{
    id: string;
    name?: string;
    image?: string;
  }>();
  const singerId = Number(Array.isArray(id) ? id[0] : id);
  const [data, setData] = useState<SingerPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { playSong } = useMoonshidPlayer();

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const result = await fetchSinger(singerId, controller.signal);
        setData(result);
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error('Singer page error:', err);
          setError('اطلاعات خواننده دریافت نشد. دوباره تلاش کن.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    if (singerId > 0) load();
    else {
      setError('شناسه خواننده معتبر نیست.');
      setLoading(false);
    }

    return () => controller.abort();
  }, [singerId]);

  const renderSong = (song: Song) => {
    const cover = getImageUrl(song.cover);
    return (
      <Pressable key={song.id} style={styles.songCard} onPress={() => playSong(song)}>
        {cover ? (
          <Image source={{ uri: cover }} style={styles.songCover} />
        ) : (
          <View style={[styles.songCover, styles.placeholder]}>
            <Text style={styles.placeholderText}>♫</Text>
          </View>
        )}
        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
          <Text style={styles.songSubtitle} numberOfLines={1}>پخش در مونشید</Text>
        </View>
        <View style={styles.playIcon}><Text style={styles.playText}>▶</Text></View>
      </Pressable>
    );
  };

  const singer = data?.singer;
  const singerImage = getImageUrl(singer?.image || (Array.isArray(image) ? image[0] : image));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d1b27" />
      <View style={styles.header}>
        <Pressable style={styles.homeButton} onPress={() => router.replace('/')}>
          <Text style={styles.homeButtonText}>⌂ خانه</Text>
        </Pressable>
        <Text style={styles.headerTitle}>صفحه خواننده</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {loading && (
          <View style={styles.state}>
            <ActivityIndicator size="large" color="#37d6c0" />
            <Text style={styles.muted}>در حال دریافت اطلاعات خواننده...</Text>
          </View>
        )}

        {!loading && error && (
          <View style={styles.state}>
            <Text style={styles.error}>{error}</Text>
            <Pressable onPress={() => router.back()} style={styles.retry}>
              <Text style={styles.retryText}>بازگشت</Text>
            </Pressable>
          </View>
        )}

        {!loading && singer && (
          <>
            <View style={styles.profile}>
              {singerImage ? (
                <Image source={{ uri: singerImage }} style={styles.singerImage} />
              ) : (
                <View style={[styles.singerImage, styles.placeholder]}>
                  <Text style={styles.placeholderText}>♪</Text>
                </View>
              )}
              <Text style={styles.singerName}>{singer.name || (Array.isArray(name) ? name[0] : name) || 'خواننده'}</Text>
              <Text style={styles.singerMeta}>
                {data?.songs.length.toLocaleString('fa-IR')} آهنگ قابل پخش
              </Text>
              {!!(singer.bio || singer.description) && (
                <Text style={styles.bio}>{singer.bio || singer.description}</Text>
              )}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.count}>{data.songs.length.toLocaleString('fa-IR')} آهنگ</Text>
              <Text style={styles.sectionTitle}>آهنگ‌های خواننده</Text>
            </View>

            {data.songs.length ? (
              <View style={styles.songsList}>{data.songs.map(renderSong)}</View>
            ) : (
              <Text style={styles.muted}>برای این خواننده آهنگ قابل پخشی پیدا نشد.</Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1b27' },
  header: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  homeButton: { backgroundColor: '#193d43', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 11 },
  homeButtonText: { color: '#37d6c0', fontSize: 12, fontWeight: '700' },
  headerTitle: { color: '#fff', fontSize: 19, fontWeight: '800' },
  content: { paddingHorizontal: 16, paddingBottom: 35 },
  profile: { alignItems: 'center', paddingVertical: 24, paddingHorizontal: 18, backgroundColor: '#142634', borderColor: '#233d4d', borderWidth: 1, borderRadius: 20, marginBottom: 27 },
  singerImage: { width: 116, height: 116, borderRadius: 58, borderWidth: 2, borderColor: '#37d6c0', backgroundColor: '#233b4b' },
  singerName: { color: '#fff', fontSize: 21, fontWeight: '800', marginTop: 15 },
  singerMeta: { color: '#37d6c0', fontSize: 12, marginTop: 7 },
  bio: { color: '#a4b4c0', fontSize: 12, lineHeight: 23, textAlign: 'center', marginTop: 14 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  count: { color: '#8295a5', fontSize: 11 },
  songsList: { gap: 10 },
  songCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 15, backgroundColor: '#142634', borderWidth: 1, borderColor: '#233d4d' },
  songCover: { width: 54, height: 54, borderRadius: 10, backgroundColor: '#233b4b' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderText: { color: '#37d6c0', fontSize: 25 },
  songInfo: { flex: 1, marginHorizontal: 12, alignItems: 'flex-end' },
  songTitle: { color: '#fff', fontSize: 13, fontWeight: '700' },
  songSubtitle: { color: '#8295a5', fontSize: 10, marginTop: 6 },
  playIcon: { width: 35, height: 35, borderRadius: 12, backgroundColor: '#193d43', alignItems: 'center', justifyContent: 'center' },
  playText: { color: '#37d6c0', fontSize: 13 },
  state: { alignItems: 'center', paddingTop: 65, gap: 14 },
  muted: { color: '#8295a5', textAlign: 'center', fontSize: 12, marginTop: 14 },
  error: { color: '#ff9a8b', textAlign: 'center', fontSize: 13 },
  retry: { backgroundColor: '#193d43', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { color: '#37d6c0', fontWeight: '700' },
});
