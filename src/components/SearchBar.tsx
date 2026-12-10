
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

const SEARCH_API = 'https://moonshid.com/moonshidapp/search-api.php?q=';
const SITE_URL = 'https://moonshid.com/';

type SearchResult = {
  type: 'song' | 'singer' | 'album';
  title: string;
  subtitle: string;
  image: string;
  url: string;
  badge: string;
};

type SearchResponse = {
  success: boolean;
  results: SearchResult[];
};

type SearchBarProps = {
  placeholder?: string;
};

export default function SearchBar({
  placeholder = 'جستجوی آهنگ، خواننده و آلبوم...',
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const value = query.trim();

    if (value.length < 2) {
      controllerRef.current?.abort();
      setResults([]);
      setLoading(false);
      setShowResults(false);
      return;
    }

    const controller = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = controller;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${SEARCH_API}${encodeURIComponent(value)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: SearchResponse = await response.json();

        if (!controller.signal.aborted) {
          setResults(data.success ? data.results : []);
          setShowResults(true);
        }
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Search error:', error);
          setResults([]);
          setShowResults(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function openSearch(value: string) {
    const searchText = value.trim();

    if (searchText.length < 2) return;

    controllerRef.current?.abort();
    setShowResults(false);

    router.push({
      pathname: '/search',
      params: { q: searchText },
    });
  }

  function getImageUrl(path: string) {
    if (!path) return '';

    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }

    return `${SITE_URL}${path.replace(/^\/+/, '')}`;
  }

  function getTypeLabel(type: SearchResult['type']) {
    switch (type) {
      case 'song':
        return 'آهنگ';
      case 'singer':
        return 'خواننده';
      case 'album':
        return 'آلبوم';
      default:
        return '';
    }
  }

  function renderResult({ item }: { item: SearchResult }) {
    const imageUrl = getImageUrl(item.image);

    return (
      <Pressable
        style={styles.resultItem}
        onPress={() => openSearch(item.title)}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.resultImage}
          />
        ) : (
          <View style={styles.imagePlaceholder} />
        )}

        <View style={styles.resultText}>
          <Text style={styles.resultTitle} numberOfLines={1}>
            {item.title}
          </Text>

          <Text style={styles.resultSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        </View>

        <Text style={styles.resultBadge}>
          {item.badge || getTypeLabel(item.type)}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <Text style={styles.searchIcon}>⌕</Text>

        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor="#8b93a5"
          textAlign="right"
          returnKeyType="search"
          onSubmitEditing={() => openSearch(query)}
          onFocus={() => {
            if (results.length > 0) setShowResults(true);
          }}
        />

        {loading && (
          <ActivityIndicator
            size="small"
            color="#8b5cf6"
            style={styles.loader}
          />
        )}

        {query.length > 0 && (
          <Pressable
            onPress={() => {
              setQuery('');
              setResults([]);
              setShowResults(false);
            }}
            style={styles.clearButton}
          >
            <Text style={styles.clearText}>×</Text>
          </Pressable>
        )}
      </View>

      {showResults && query.trim().length >= 2 && (
        <View style={styles.resultsContainer}>
          {results.length > 0 ? (
            <>
              <FlatList
                data={results}
                keyExtractor={(item, index) =>
                  `${item.type}-${item.url}-${index}`
                }
                renderItem={renderResult}
                keyboardShouldPersistTaps="handled"
                scrollEnabled={false}
              />

              <Pressable
                style={styles.viewAllButton}
                onPress={() => openSearch(query)}
              >
                <Text style={styles.viewAllText}>
                  مشاهده نتایج جستجو
                </Text>
              </Pressable>
            </>
          ) : (
            !loading && (
              <Text style={styles.emptyText}>
                نتیجه‌ای پیدا نشد
              </Text>
            )
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    zIndex: 10,
  },
  inputWrapper: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  searchIcon: {
    color: '#a78bfa',
    fontSize: 27,
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
    paddingVertical: 12,
  },
  loader: {
    marginLeft: 8,
  },
  clearButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  clearText: {
    color: '#94a3b8',
    fontSize: 25,
  },
  resultsContainer: {
    marginTop: 8,
    backgroundColor: '#1e293b',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  resultImage: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: '#0f172a',
  },
  imagePlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: '#334155',
  },
  resultText: {
    flex: 1,
    marginHorizontal: 10,
    alignItems: 'flex-end',
  },
  resultTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  resultSubtitle: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 4,
  },
  resultBadge: {
    color: '#a78bfa',
    fontSize: 10,
    backgroundColor: '#312e81',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  viewAllButton: {
    padding: 14,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  viewAllText: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    padding: 18,
    fontSize: 13,
  },
});
