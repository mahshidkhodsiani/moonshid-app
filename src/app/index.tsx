
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const API_URL = "https://moonshid.com/api/home.php";

const SITE_LOGO = "https://moonshid.com/images/1.png";
const HERO_IMAGE = "https://moonshid.com/images/2.png";

const COLORS = {
  primary: "#8b5cf6",
  secondary: "#3b82f6",
  accent: "#22c55e",
  gold: "#fbbf24",
  dark: "#0f172a",
  darkLight: "#1e293b",
  white: "#ffffff",
  muted: "rgba(255,255,255,0.6)",
};

type Song = {
  id: number;
  title: string;
  audio: string;
  cover: string | null;
  singer: {
    id: number;
    name: string;
  };
};

type Singer = {
  id: number;
  name: string;
  image: string | null;
};

type Stats = {
  songs: number;
  singers: number;
};

type HomeData = {
  songs: Song[];
  singers: Singer[];
  stats: Stats | null;
};

export default function HomeScreen() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [singers, setSingers] = useState<Singer[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [currentSong, setCurrentSong] = useState<Song | null>(null);

  const player = useAudioPlayer(null, {
    updateInterval: 500,
  });

  const playerStatus = useAudioPlayerStatus(player);

  async function loadHome() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("خطا در دریافت اطلاعات سایت");
      }

      const data: HomeData = await response.json();

      setSongs(data.songs ?? []);
      setSingers(data.singers ?? []);
      setStats(data.stats ?? null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHome();
  }, []);

  async function playSong(song: Song) {
    try {
      if (currentSong?.id === song.id) {
        if (playerStatus.playing) {
          player.pause();
        } else {
          player.play();
        }
        return;
      }

      setCurrentSong(song);

      player.replace({
        uri: song.audio,
      });

      player.play();
    } catch {
      setError("پخش این آهنگ با مشکل مواجه شد");
    }
  }

  const filteredSongs = songs.filter((song) => {
    const searchText = query.trim().toLowerCase();

    if (!searchText) return true;

    return (
      song.title.toLowerCase().includes(searchText) ||
      song.singer.name.toLowerCase().includes(searchText)
    );
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.dark} />

        <Image source={{ uri: SITE_LOGO }} style={styles.loadingLogo} />

        <ActivityIndicator size="large" color={COLORS.accent} />

        <Text style={styles.loadingText}>
          در حال دریافت خاطرات شما...
        </Text>
      </SafeAreaView>
    );
  }

  if (error && songs.length === 0) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.dark} />

        <Text style={styles.errorText}>{error}</Text>

        <Pressable style={styles.retryButton} onPress={loadHome}>
          <Text style={styles.retryButtonText}>تلاش دوباره</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.dark} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: currentSong ? 125 : 35,
        }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <Image source={{ uri: SITE_LOGO }} style={styles.logo} />

            <View>
              <Text style={styles.brandTitle}>مونشید</Text>
              <Text style={styles.brandSubtitle}>دنیایی از خاطرات</Text>
            </View>
          </View>

          <Text style={styles.headerIcon}>♫</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="جستجوی آهنگ یا خواننده..."
            placeholderTextColor="rgba(255,255,255,0.45)"
            style={styles.searchInput}
            textAlign="right"
          />

          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")}>
              <Text style={styles.clearSearch}>×</Text>
            </Pressable>
          )}
        </View>

        {/* Hero */}
        <ImageBackground
          source={{ uri: HERO_IMAGE }}
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>مونشید</Text>

            <Text style={styles.heroSubtitle}>
              جایی برای موسیقی، خاطرات و نوستالژی
            </Text>

            <Text style={styles.heroDescription}>
              دوباره به خاطرات شیرین گذشته سفر کن
            </Text>

            <Pressable
              style={styles.heroButton}
              onPress={() => playSong(songs[0])}
              disabled={songs.length === 0}
            >
              <Text style={styles.heroButtonText}>
                ▶  شنیدن جدیدترین آهنگ
              </Text>
            </Pressable>
          </View>
        </ImageBackground>

        {/* Statistics */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>♫</Text>
            <Text style={styles.statNumber}>
              {stats?.songs ?? songs.length}
            </Text>
            <Text style={styles.statLabel}>آهنگ</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>♬</Text>
            <Text style={styles.statNumber}>
              {stats?.singers ?? singers.length}
            </Text>
            <Text style={styles.statLabel}>خواننده</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>♡</Text>
            <Text style={styles.statNumber}>نوستالژی</Text>
            <Text style={styles.statLabel}>خاطرات ماندگار</Text>
          </View>
        </View>

        {/* Songs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>آخرین آهنگ‌ها</Text>
            <Text style={styles.sectionIcon}>♫</Text>
          </View>

          {filteredSongs.length === 0 ? (
            <Text style={styles.emptyText}>
              آهنگی با این مشخصات پیدا نشد.
            </Text>
          ) : (
            filteredSongs.map((song) => {
              const isCurrent = currentSong?.id === song.id;
              const isPlaying = isCurrent && playerStatus.playing;

              return (
                <Pressable
                  key={song.id}
                  style={[
                    styles.songCard,
                    isCurrent && styles.songCardActive,
                  ]}
                  onPress={() => playSong(song)}
                >
                  <Image
                    source={{
                      uri: song.cover || SITE_LOGO,
                    }}
                    style={styles.songCover}
                  />

                  <View style={styles.songInfo}>
                    <Text style={styles.songTitle} numberOfLines={1}>
                      {song.title}
                    </Text>

                    <Text style={styles.songSinger} numberOfLines={1}>
                      {song.singer?.name ?? "خواننده نامشخص"}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.playButton,
                      isCurrent && styles.playButtonActive,
                    ]}
                  >
                    <Text style={styles.playButtonText}>
                      {isPlaying ? "Ⅱ" : "▶"}
                    </Text>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* Singers */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>خوانندگان محبوب</Text>
            <Text style={styles.sectionIcon}>♬</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.singersList}
          >
            {singers.map((singer) => (
              <View key={singer.id} style={styles.singerCard}>
                <Image
                  source={{
                    uri: singer.image || SITE_LOGO,
                  }}
                  style={styles.singerImage}
                />

                <Text style={styles.singerName} numberOfLines={2}>
                  {singer.name}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Image source={{ uri: SITE_LOGO }} style={styles.footerLogo} />

          <Text style={styles.footerTitle}>مونشید</Text>

          <Text style={styles.footerText}>
            جایی برای موسیقی، خاطرات و نوستالژی
          </Text>

          <Text style={styles.footerCopyright}>
            © Moonshid
          </Text>
        </View>
      </ScrollView>

      {/* Mini Player */}
      {currentSong && (
        <View style={styles.miniPlayer}>
          <Image
            source={{
              uri: currentSong.cover || SITE_LOGO,
            }}
            style={styles.miniCover}
          />

          <View style={styles.miniInfo}>
            <Text style={styles.miniTitle} numberOfLines={1}>
              {currentSong.title}
            </Text>

            <Text style={styles.miniSinger} numberOfLines={1}>
              {currentSong.singer?.name}
            </Text>
          </View>

          <Pressable
            style={styles.miniPlayButton}
            onPress={() => {
              if (playerStatus.playing) {
                player.pause();
              } else {
                player.play();
              }
            }}
          >
            <Text style={styles.miniPlayText}>
              {playerStatus.playing ? "Ⅱ" : "▶"}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.dark,
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },

  loadingLogo: {
    width: 85,
    height: 85,
    resizeMode: "contain",
    borderRadius: 18,
  },

  loadingText: {
    color: COLORS.white,
    fontSize: 14,
  },

  errorText: {
    color: "#ff7777",
    fontSize: 15,
    textAlign: "center",
    marginHorizontal: 25,
  },

  retryButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },

  retryButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
  },

  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },

  brand: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },

  logo: {
    width: 43,
    height: 43,
    borderRadius: 10,
    resizeMode: "contain",
  },

  brandTitle: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "900",
    textAlign: "right",
  },

  brandSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: "right",
  },

  headerIcon: {
    color: COLORS.gold,
    fontSize: 32,
  },

  searchContainer: {
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 18,
    height: 52,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.45)",
    backgroundColor: COLORS.darkLight,
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
  },

  searchIcon: {
    color: COLORS.accent,
    fontSize: 25,
    marginLeft: 10,
  },

  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 13,
    paddingVertical: 8,
  },

  clearSearch: {
    color: COLORS.muted,
    fontSize: 24,
    paddingHorizontal: 5,
  },

  hero: {
    height: 260,
    marginHorizontal: 16,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: COLORS.darkLight,
  },

  heroImage: {
    borderRadius: 22,
  },

  heroOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.67)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },

  heroTitle: {
    color: COLORS.gold,
    fontSize: 38,
    fontWeight: "900",
    marginBottom: 8,
  },

  heroSubtitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
  },

  heroDescription: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    marginTop: 8,
  },

  heroButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 23,
    paddingVertical: 12,
    borderRadius: 30,
    marginTop: 20,
  },

  heroButtonText: {
    color: COLORS.white,
    fontWeight: "bold",
    fontSize: 13,
  },

  statsContainer: {
    flexDirection: "row-reverse",
    gap: 9,
    marginHorizontal: 16,
    marginTop: 18,
  },

  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 15,
    paddingVertical: 13,
    alignItems: "center",
  },

  statIcon: {
    color: COLORS.gold,
    fontSize: 20,
  },

  statNumber: {
    color: COLORS.gold,
    fontSize: 19,
    fontWeight: "900",
    marginTop: 3,
  },

  statLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },

  section: {
    marginTop: 28,
    paddingHorizontal: 17,
  },

  sectionHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 15,
    gap: 9,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
  },

  sectionIcon: {
    color: COLORS.accent,
    fontSize: 22,
  },

  songCard: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    borderRadius: 15,
    padding: 10,
    marginBottom: 10,
    gap: 12,
  },

  songCardActive: {
    borderColor: COLORS.accent,
    backgroundColor: "rgba(34,197,94,0.08)",
  },

  songCover: {
    width: 53,
    height: 53,
    borderRadius: 11,
    backgroundColor: COLORS.darkLight,
  },

  songInfo: {
    flex: 1,
    alignItems: "flex-end",
  },

  songTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "bold",
    textAlign: "right",
  },

  songSinger: {
    color: COLORS.gold,
    fontSize: 11,
    marginTop: 6,
    textAlign: "right",
  },

  playButton: {
    width: 39,
    height: 39,
    borderRadius: 25,
    backgroundColor: "rgba(34,197,94,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  playButtonActive: {
    backgroundColor: COLORS.accent,
  },

  playButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },

  emptyText: {
    color: COLORS.muted,
    textAlign: "center",
    paddingVertical: 25,
  },

  singersList: {
    flexDirection: "row-reverse",
    gap: 13,
    paddingBottom: 8,
  },

  singerCard: {
    width: 105,
    backgroundColor: "rgba(255,255,255,0.045)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.07)",
    borderRadius: 15,
    alignItems: "center",
    padding: 12,
  },

  singerImage: {
    width: 65,
    height: 65,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: COLORS.gold,
    backgroundColor: COLORS.darkLight,
  },

  singerName: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "bold",
    marginTop: 9,
    textAlign: "center",
  },

  footer: {
    alignItems: "center",
    marginTop: 38,
    paddingVertical: 25,
    backgroundColor: "rgba(0,0,0,0.18)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },

  footerLogo: {
    width: 45,
    height: 45,
    borderRadius: 10,
    resizeMode: "contain",
  },

  footerTitle: {
    color: COLORS.gold,
    fontSize: 19,
    fontWeight: "900",
    marginTop: 8,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  footerCopyright: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 10,
    marginTop: 15,
  },

  miniPlayer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#111c32",
    borderTopWidth: 1,
    borderTopColor: "rgba(34,197,94,0.35)",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
  },

  miniCover: {
    width: 43,
    height: 43,
    borderRadius: 9,
    backgroundColor: COLORS.darkLight,
  },

  miniInfo: {
    flex: 1,
    alignItems: "flex-end",
  },

  miniTitle: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "bold",
  },

  miniSinger: {
    color: COLORS.gold,
    fontSize: 10,
    marginTop: 4,
  },

  miniPlayButton: {
    width: 43,
    height: 43,
    borderRadius: 25,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },

  miniPlayText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "bold",
  },
});
