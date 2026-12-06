import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { fetchSingers, SITE_URL, type Singer } from '../lib/api';

const PER_PAGE = 20;

function getImageUrl(path: string | null) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
}

export default function SingersScreen() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [singers, setSingers] = useState<Singer[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');
        const result = await fetchSingers(page, query, controller.signal);
        setSingers(result.singers);
        setTotal(result.total);
        setTotalPages(Math.max(1, result.total_pages || 1));
      } catch (e) {
        if (!controller.signal.aborted) {
          console.error('Singers list error:', e);
          setError('خواننده‌ها دریافت نشدند. مطمئن شو فایل singers-api.php روی سایت قرار گرفته است.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query.trim() ? 350 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [page, query, retryToken]);

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const renderSinger = (singer: Singer) => {
    const image = getImageUrl(singer.image);
    return (
      <Pressable
        key={singer.id}
        style={styles.singerCard}
        onPress={() => router.push({
          pathname: '/singer/[id]',
          params: { id: String(singer.id), name: singer.name },
        })}
      >
        {image ? (
          <Image source={{ uri: image }} style={styles.singerImage} />
        ) : (
          <View style={[styles.singerImage, styles.placeholder]}>
            <Text style={styles.placeholderIcon}>♪</Text>
          </View>
        )}
        <Text style={styles.singerName} numberOfLines={1}>{singer.name}</Text>
        <Text style={styles.openText}>مشاهده آهنگ‌ها</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d1b27" />
      <View style={styles.header}>
        <Pressable style={styles.homeButton} onPress={() => router.replace('/')}>
          <Text style={styles.homeButtonText}>⌂ خانه</Text>
        </Pressable>
        <Text style={styles.headerTitle}>خواننده‌ها</Text>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={query}
          onChangeText={changeQuery}
          placeholder="جست‌وجوی نام خواننده..."
          placeholderTextColor="#8295a5"
          style={styles.searchInput}
          textAlign="right"
          returnKeyType="search"
        />
        {!!query && (
          <Pressable onPress={() => changeQuery('')} style={styles.clearButton}>
            <Text style={styles.clearText}>×</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>{total.toLocaleString('fa-IR')} خواننده</Text>
        <Text style={styles.resultTitle}>همه خواننده‌ها</Text>
      </View>

      {loading ? (
        <View style={styles.state}>
          <ActivityIndicator size="large" color="#37d6c0" />
          <Text style={styles.muted}>در حال دریافت خواننده‌ها...</Text>
        </View>
      ) : error ? (
        <View style={styles.state}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={() => setRetryToken((value) => value + 1)} style={styles.retryButton}>
            <Text style={styles.retryText}>تلاش دوباره</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {singers.length ? (
            <View style={styles.grid}>{singers.map(renderSinger)}</View>
          ) : (
            <Text style={styles.muted}>خواننده‌ای با این نام پیدا نشد.</Text>
          )}

          {totalPages > 1 && (
            <View style={styles.pagination}>
              <Pressable
                style={[styles.pageButton, page >= totalPages && styles.disabled]}
                disabled={page >= totalPages}
                onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <Text style={styles.pageButtonText}>بعدی ←</Text>
              </Pressable>
              <Text style={styles.pageInfo}>
                صفحه {page.toLocaleString('fa-IR')} از {totalPages.toLocaleString('fa-IR')}
              </Text>
              <Pressable
                style={[styles.pageButton, page <= 1 && styles.disabled]}
                disabled={page <= 1}
                onPress={() => setPage((p) => Math.max(1, p - 1))}
              >
                <Text style={styles.pageButtonText}>→ قبلی</Text>
              </Pressable>
            </View>
          )}
          <Text style={styles.paginationCaption}>
            نمایش {singers.length.toLocaleString('fa-IR')} از {total.toLocaleString('fa-IR')} خواننده
            {' · '}هر صفحه {PER_PAGE.toLocaleString('fa-IR')} مورد
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d1b27' },
  header: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 17, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  homeButton: { backgroundColor: '#193d43', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 11 },
  homeButtonText: { color: '#37d6c0', fontSize: 12, fontWeight: '700' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },
  searchBox: { marginHorizontal: 16, marginBottom: 20, minHeight: 52, borderRadius: 15, backgroundColor: '#172b3b', borderWidth: 1, borderColor: '#294252', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13 },
  searchIcon: { color: '#37d6c0', fontSize: 24, marginRight: 9 },
  searchInput: { flex: 1, color: '#fff', fontSize: 13, paddingVertical: 12 },
  clearButton: { paddingHorizontal: 8, paddingVertical: 3 },
  clearText: { color: '#a4b4c0', fontSize: 22 },
  resultHeader: { paddingHorizontal: 18, marginBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  resultCount: { color: '#8295a5', fontSize: 11 },
  content: { paddingHorizontal: 14, paddingBottom: 35 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  singerCard: { width: '48%', backgroundColor: '#142634', borderRadius: 16, borderWidth: 1, borderColor: '#233d4d', alignItems: 'center', padding: 14, marginBottom: 2 },
  singerImage: { width: 82, height: 82, borderRadius: 41, backgroundColor: '#233b4b', borderWidth: 1, borderColor: '#37d6c0' },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderIcon: { color: '#37d6c0', fontSize: 28 },
  singerName: { color: '#fff', fontSize: 13, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  openText: { color: '#37d6c0', fontSize: 10, marginTop: 6 },
  state: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 25, gap: 13 },
  muted: { color: '#8295a5', textAlign: 'center', fontSize: 12, paddingVertical: 20 },
  error: { color: '#ff9a8b', textAlign: 'center', fontSize: 12, lineHeight: 22 },
  retryButton: { backgroundColor: '#193d43', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  retryText: { color: '#37d6c0', fontWeight: '700' },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, gap: 8 },
  pageButton: { backgroundColor: '#193d43', paddingHorizontal: 13, paddingVertical: 11, borderRadius: 11 },
  pageButtonText: { color: '#37d6c0', fontSize: 11, fontWeight: '800' },
  disabled: { opacity: 0.35 },
  pageInfo: { color: '#fff', fontSize: 11, fontWeight: '700' },
  paginationCaption: { color: '#8295a5', textAlign: 'center', fontSize: 10, marginTop: 13 },
});
