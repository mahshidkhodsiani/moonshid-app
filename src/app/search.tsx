
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Keyboard,
    Alert,
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import {
    searchContent,
    type SearchResult,
} from '../lib/api';
import { useMoonshidPlayer } from '../components/AudioPlayerProvider';

const SITE_URL = 'https://moonshid.com/';

const GROUPS: Record<SearchResult['type'], string> = {
  song: 'آهنگ‌ها',
  singer: 'خواننده‌ها',
  album: 'آلبوم‌ها',
};

function getImageUrl(path: string | null) {
  if (!path) return null;

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
}

export default function SearchScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();

  const initialQuery = Array.isArray(q) ? q[0] : q ?? '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const { playSong } = useMoonshidPlayer();

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const runSearch = useCallback(async (value: string) => {
    const searchTerm = value.trim();

    if (searchTerm.length < 2) {
      setResults([]);
      setError(null);
      setSearched(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const data = await searchContent(searchTerm);

      setResults(data);
    } catch (err) {
      console.error('Search error:', err);
      setResults([]);
      setError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setError(null);
      setSearched(false);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      setSearched(true);

      try {
        const data = await searchContent(query.trim(), controller.signal);
        setResults(data);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error('Search error:', err);
        setResults([]);
        setError('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = () => {
    Keyboard.dismiss();
    runSearch(query);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setError(null);
    setSearched(false);
  };

  const openResult = (item: SearchResult) => {
    if (item.type === 'singer') {
      const match = item.url.match(/[?&]id=(\d+)/);
      const singerId = item.id ?? (match ? Number(match[1]) : 0);

      if (singerId > 0) {
        router.push({
          pathname: '/singer/[id]',
          params: {
            id: String(singerId),
            name: item.title,
            image: item.image ?? '',
          },
        });
      } else {
        Alert.alert('خطا', 'شناسه این خواننده از سرور دریافت نشد.');
      }
      return;
    }

    if (item.type === 'song') {
      if (!item.audio) {
        Alert.alert('فایل صوتی موجود نیست', 'برای این آهنگ هنوز آدرس فایل صوتی از سرور دریافت نشده است.');
        return;
      }

      playSong({
        id: item.id ?? 0,
        title: item.title,
        audio: item.audio,
        image: item.image,
        subtitle: item.subtitle,
      });
      return;
    }

    Alert.alert(
      item.type === 'singer' ? 'خواننده' : 'آلبوم',
      'در حال حاضر پخش مستقیم از این بخش فقط برای خود آهنگ‌ها فعال است. نام آهنگ را جست‌وجو کن و روی نتیجه آهنگ بزن.'
    );
  };

  const renderResult = (item: SearchResult) => {
    const imageUrl = getImageUrl(item.image);

    return (
      <Pressable
        key={`${item.type}-${item.id ?? item.url}`}
        style={styles.resultCard}
        onPress={() => openResult(item)}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={[
              styles.resultImage,
              item.type === 'singer' && styles.singerImage,
            ]}
          />
        ) : (
          <View
            style={[
              styles.resultImage,
              styles.imagePlaceholder,
              item.type === 'singer' && styles.singerImage,
            ]}
          >
            <Text style={styles.placeholderIcon}>
              {item.type === 'song' ? '♫' : item.type === 'singer' ? '♪' : '▧'}
            </Text>
          </View>
        )}

        <View style={styles.resultInfo}>
          <Text style={styles.resultTitle} numberOfLines={1}>
            {item.title}
          </Text>

          <Text style={styles.resultSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        </View>

        <View
          style={[
            styles.badge,
            item.type === 'song' && styles.songBadge,
            item.type === 'singer' && styles.singerBadge,
            item.type === 'album' && styles.albumBadge,
          ]}
        >
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
      </Pressable>
    );
  };

  const renderGroups = () => {
    const types: SearchResult['type'][] = ['song', 'singer', 'album'];

    return types.map((type) => {
      const groupResults = results.filter((item) => item.type === type);

      if (groupResults.length === 0) return null;

      return (
        <View key={type} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionCount}>
              {groupResults.length.toLocaleString('fa-IR')} نتیجه
            </Text>

            <Text style={styles.sectionTitle}>{GROUPS[type]}</Text>
          </View>

          <View style={styles.resultsList}>
            {groupResults.map(renderResult)}
          </View>
        </View>
      );
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0d1b27"
      />

      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.replace('/')}
        >
          <Text style={styles.backButtonText}>خانه</Text>
        </Pressable>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>جست‌وجو</Text>
          <Text style={styles.headerSubtitle}>
            آهنگ، خواننده و آلبوم مورد نظرت را پیدا کن
          </Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSubmit}
          placeholder="چی گوش کنیم؟"
          placeholderTextColor="#718696"
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          textAlign="right"
        />

        {query.length > 0 && (
          <Pressable onPress={clearSearch} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>×</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {query.trim().length < 2 && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageIcon}>⌕</Text>
            <Text style={styles.messageTitle}>
              دنبال چه چیزی می‌گردی؟
            </Text>
            <Text style={styles.messageDescription}>
              نام آهنگ، خواننده یا آلبوم را وارد کن.
            </Text>
          </View>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#37d6c0" />
            <Text style={styles.loadingText}>در حال جست‌وجو...</Text>
          </View>
        )}

        {!loading && error && (
          <View style={styles.messageContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={handleSubmit}
            >
              <Text style={styles.retryButtonText}>تلاش مجدد</Text>
            </Pressable>
          </View>
        )}

        {!loading && !error && searched && results.length === 0 && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageIcon}>⌕</Text>
            <Text style={styles.messageTitle}>
              نتیجه‌ای پیدا نشد
            </Text>
            <Text style={styles.messageDescription}>
              برای «{query.trim()}» نتیجه‌ای در مونشید پیدا نکردیم.
            </Text>
          </View>
        )}

        {!loading && !error && results.length > 0 && (
          <>
            <Text style={styles.resultsHeading}>
              نتایج جست‌وجو برای «{query.trim()}»
            </Text>

            {renderGroups()}

            <Text style={styles.footerNote}>
              برای پخش، روی نتیجه‌ای که نوع آن آهنگ است بزن.
            </Text>
          </>
        )}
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
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#172c3b',
    alignItems: 'center',
    justifyContent: 'center',
  },

  backButtonText: {
    color: '#37d6c0',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },

  headerInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },

  headerTitle: {
    color: '#ffffff',
    fontSize: 21,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#8295a5',
    fontSize: 11,
    marginTop: 5,
  },

  searchBox: {
    marginHorizontal: 16,
    height: 55,
    borderRadius: 16,
    backgroundColor: '#172c3b',
    borderWidth: 1,
    borderColor: '#294252',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  searchIcon: {
    color: '#37d6c0',
    fontSize: 29,
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
    height: '100%',
  },

  clearButton: {
    paddingHorizontal: 7,
    paddingVertical: 3,
  },

  clearButtonText: {
    color: '#8295a5',
    fontSize: 25,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 45,
  },

  messageContainer: {
    alignItems: 'center',
    paddingTop: 65,
    paddingHorizontal: 20,
  },

  messageIcon: {
    color: '#37d6c0',
    fontSize: 48,
    marginBottom: 12,
  },

  messageTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },

  messageDescription: {
    color: '#8295a5',
    fontSize: 12,
    marginTop: 9,
    lineHeight: 22,
    textAlign: 'center',
  },

  loadingContainer: {
    alignItems: 'center',
    paddingTop: 55,
    gap: 12,
  },

  loadingText: {
    color: '#8295a5',
    fontSize: 12,
  },

  errorText: {
    color: '#ff9a8b',
    fontSize: 13,
    textAlign: 'center',
  },

  retryButton: {
    marginTop: 16,
    backgroundColor: '#193d43',
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },

  retryButtonText: {
    color: '#37d6c0',
    fontSize: 12,
    fontWeight: '700',
  },

  resultsHeading: {
    color: '#a4b4c0',
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 23,
  },

  section: {
    marginBottom: 28,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },

  sectionTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },

  sectionCount: {
    color: '#8295a5',
    fontSize: 10,
  },

  resultsList: {
    gap: 10,
  },

  resultCard: {
    minHeight: 76,
    backgroundColor: '#142634',
    borderWidth: 1,
    borderColor: '#233d4d',
    borderRadius: 15,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },

  resultImage: {
    width: 54,
    height: 54,
    borderRadius: 11,
    backgroundColor: '#233b4b',
  },

  singerImage: {
    borderRadius: 27,
  },

  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  placeholderIcon: {
    color: '#37d6c0',
    fontSize: 23,
  },

  resultInfo: {
    flex: 1,
    marginHorizontal: 11,
    alignItems: 'flex-end',
  },

  resultTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },

  resultSubtitle: {
    color: '#8295a5',
    fontSize: 11,
    marginTop: 7,
    textAlign: 'right',
  },

  badge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 3,
  },

  songBadge: {
    backgroundColor: '#193d32',
  },

  singerBadge: {
    backgroundColor: '#44391e',
  },

  albumBadge: {
    backgroundColor: '#1e3650',
  },

  badgeText: {
    color: '#dce6ec',
    fontSize: 10,
  },

  footerNote: {
    color: '#627989',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 5,
  },
});
