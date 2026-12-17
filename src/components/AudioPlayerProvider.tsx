import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SITE_URL = 'https://moonshid.com/';
const APP_API_URL = 'https://moonshid.com/moonshidapp';

export type PlayableSong = {
  id: number;
  title: string;
  audio: string | null;
  cover?: string | null;
  image?: string | null;
  singer?: { id?: number; name: string } | null;
  subtitle?: string;
};

type AudioPlayerContextValue = {
  currentSong: PlayableSong | null;
  isPlaying: boolean;
  isBuffering: boolean;
  playSong: (song: PlayableSong, queue?: PlayableSong[]) => void;
  playNext: () => void;
  playPrevious: () => void;
  togglePlayback: () => void;
  stopPlayback: () => void;
};

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function useMoonshidPlayer() {
  const value = useContext(AudioPlayerContext);
  if (!value) throw new Error('useMoonshidPlayer must be used inside AudioPlayerProvider');
  return value;
}

function resolveAudioUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
}

function resolveImageUrl(path?: string | null) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.replace(/^\/+/, '')}`;
}

function MiniPlayer({
  player,
  currentSong,
  bottomInset,
  onToggle,
  onStop,
  onNext,
  onPrevious,
}: {
  player: ReturnType<typeof useAudioPlayer>;
  currentSong: PlayableSong | null;
  bottomInset: number;
  onToggle: () => void;
  onStop: () => void;
  onNext: () => void;
  onPrevious: () => void;
}) {
  const status = useAudioPlayerStatus(player);
  if (!currentSong) return null;

  const image = resolveImageUrl(currentSong.cover ?? currentSong.image);
  const duration = status.duration || 0;
  const progress = duration > 0 ? Math.min(100, (status.currentTime / duration) * 100) : 0;
  const fmt = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

  return (
    <View style={[styles.playerWrap, { paddingBottom: Math.max(bottomInset, 12) + 6 }]}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.playerRow}>
        <Pressable onPress={onStop} style={styles.stopButton} accessibilityLabel="بستن پخش‌کننده">
          <Text style={styles.stopText}>×</Text>
        </Pressable>
        <View style={styles.controls}>
          <Pressable onPress={onPrevious} style={styles.skipButton} accessibilityLabel="آهنگ قبلی">
            <Text style={styles.skipText}>⏮</Text>
          </Pressable>
          <Pressable
            onPress={onToggle}
            style={styles.playButton}
            accessibilityLabel={status.playing ? 'توقف موقت' : 'ادامه پخش'}
          >
            <Text style={styles.playText}>{status.playing ? 'Ⅱ' : '▶'}</Text>
          </Pressable>
          <Pressable onPress={onNext} style={styles.skipButton} accessibilityLabel="آهنگ بعدی">
            <Text style={styles.skipText}>⏭</Text>
          </Pressable>
        </View>
        <View style={styles.songInfo}>
          <Text numberOfLines={1} style={styles.songTitle}>
            {currentSong.title}
          </Text>
          <Text numberOfLines={1} style={styles.songArtist}>
            {currentSong.singer?.name ?? currentSong.subtitle ?? 'مونشید'}
            {status.isBuffering ? ' · در حال بارگذاری...' : ''}
          </Text>
          <Text style={styles.timeText}>
            {fmt(status.currentTime || 0)} / {fmt(duration)}
          </Text>
        </View>
        {image ? (
          <Image source={{ uri: image }} style={styles.cover} />
        ) : (
          <View style={[styles.cover, styles.coverFallback]}>
            <Text style={styles.coverIcon}>♫</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const [currentSong, setCurrentSong] = useState<PlayableSong | null>(null);
  const [queue, setQueue] = useState<PlayableSong[]>([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const status = useAudioPlayerStatus(player);
  const finishHandled = useRef(false);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      shouldPlayInBackground: true,
    }).catch((error) => console.warn('Audio mode error:', error));
  }, []);

  const startSong = useCallback(
    async (song: PlayableSong) => {
      try {
        let audioPath = song.audio;

        if (!audioPath && song.id > 0) {
          const response = await fetch(`${APP_API_URL}/song-api.php?id=${song.id}`);
          if (!response.ok) throw new Error(`Song API Error: ${response.status}`);
          const data: any = await response.json();
          audioPath = data?.song?.audio ?? data?.song?.song_file ?? null;
        }

        if (!audioPath) throw new Error(`فایل صوتی برای «${song.title}» پیدا نشد.`);

        const playableSong = { ...song, audio: audioPath };
        const artworkUrl = resolveImageUrl(playableSong.cover ?? playableSong.image) ?? undefined;

        // فعال‌سازی کنترل‌های رسانه‌ای اندروید و نمایش مشخصات آهنگ روی صفحه قفل
        player.setActiveForLockScreen(true, {
          title: playableSong.title,
          artist: playableSong.singer?.name ?? playableSong.subtitle ?? 'مونشید',
          albumTitle: 'Moonshid',
          artworkUrl,
        });

        setCurrentSong(playableSong);
        finishHandled.current = false;
        player.replace(resolveAudioUrl(audioPath));
        player.play();
      } catch (error) {
        console.error('Could not play song:', error);
      }
    },
    [player]
  );

  const playSong = useCallback(
    (song: PlayableSong, songs?: PlayableSong[]) => {
      const nextQueue = songs?.length ? songs : [song];
      const foundIndex = nextQueue.findIndex((item) => item.id === song.id);
      const index = foundIndex >= 0 ? foundIndex : 0;
      setQueue(nextQueue);
      setQueueIndex(index);
      void startSong(song);
    },
    [startSong]
  );

  const playAt = useCallback(
    (index: number) => {
      if (index < 0 || index >= queue.length) return;
      setQueueIndex(index);
      void startSong(queue[index]);
    },
    [queue, startSong]
  );

  const playNext = useCallback(() => playAt(queueIndex + 1), [playAt, queueIndex]);

  const playPrevious = useCallback(() => {
    if (status.currentTime > 3) {
      player.seekTo(0);
      return;
    }
    playAt(queueIndex - 1);
  }, [playAt, player, queueIndex, status.currentTime]);

  useEffect(() => {
    if (status.didJustFinish && !finishHandled.current) {
      finishHandled.current = true;
      if (queueIndex + 1 < queue.length) playAt(queueIndex + 1);
    }
    if (!status.didJustFinish) finishHandled.current = false;
  }, [status.didJustFinish, queueIndex, queue.length, playAt]);

  const togglePlayback = useCallback(() => {
    if (status.playing) player.pause();
    else if (currentSong) player.play();
  }, [currentSong, player, status.playing]);

  const stopPlayback = useCallback(() => {
    player.pause();
    player.clearLockScreenControls();
    player.seekTo(0);
    setCurrentSong(null);
  }, [player]);

  const value = useMemo(
    () => ({
      currentSong,
      isPlaying: status.playing,
      isBuffering: status.isBuffering,
      playSong,
      playNext,
      playPrevious,
      togglePlayback,
      stopPlayback,
    }),
    [currentSong, status.playing, status.isBuffering, playSong, playNext, playPrevious, togglePlayback, stopPlayback]
  );

  return (
    <AudioPlayerContext.Provider value={value}>
      <View style={styles.root}>
        <View style={styles.screen}>{children}</View>
        <MiniPlayer
          player={player}
          currentSong={currentSong}
          bottomInset={insets.bottom}
          onToggle={togglePlayback}
          onStop={stopPlayback}
          onNext={playNext}
          onPrevious={playPrevious}
        />
      </View>
    </AudioPlayerContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f172a' },
  screen: { flex: 1 },
  playerWrap: {
    backgroundColor: 'rgba(15,23,42,0.98)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
  },
  progressTrack: {
    height: 3,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 9,
  },
  progressFill: { height: 3, backgroundColor: '#22c55e' },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  stopButton: { width: 24, height: 42, alignItems: 'center', justifyContent: 'center' },
  stopText: { color: '#94a3b8', fontSize: 23 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  skipButton: { width: 31, height: 38, alignItems: 'center', justifyContent: 'center' },
  skipText: { color: '#fff', fontSize: 17 },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#22c55e',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#22c55e',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  playText: { color: '#fff', fontSize: 19, fontWeight: '900' },
  songInfo: { flex: 1, alignItems: 'flex-end', minWidth: 0 },
  songTitle: { color: '#fff', fontSize: 12, fontWeight: '800' },
  songArtist: { color: '#94a3b8', fontSize: 10, marginTop: 3 },
  timeText: { color: '#64748b', fontSize: 9, marginTop: 3 },
  cover: { width: 46, height: 46, borderRadius: 10, backgroundColor: '#1e293b' },
  coverFallback: { alignItems: 'center', justifyContent: 'center' },
  coverIcon: { color: '#fbbf24', fontSize: 22 },
});
