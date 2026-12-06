import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { SITE_URL } from '../lib/api';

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
  playSong: (song: PlayableSong) => void;
  togglePlayback: () => void;
  stopPlayback: () => void;
};

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function useMoonshidPlayer() {
  const value = useContext(AudioPlayerContext);
  if (!value) {
    throw new Error('useMoonshidPlayer must be used inside AudioPlayerProvider');
  }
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

function MiniPlayer({ player, currentSong, onToggle, onStop }: {
  player: ReturnType<typeof useAudioPlayer>;
  currentSong: PlayableSong | null;
  onToggle: () => void;
  onStop: () => void;
}) {
  const status = useAudioPlayerStatus(player);
  if (!currentSong) return null;

  const image = resolveImageUrl(currentSong.cover ?? currentSong.image);
  const duration = status.duration || 0;
  const progress = duration > 0 ? Math.min(100, (status.currentTime / duration) * 100) : 0;

  return (
    <View style={styles.playerWrap}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%` }]} />
      </View>
      <View style={styles.playerRow}>
        <Pressable onPress={onStop} style={styles.stopButton} accessibilityLabel="بستن پخش‌کننده">
          <Text style={styles.stopText}>×</Text>
        </Pressable>
        <Pressable onPress={onToggle} style={styles.playButton} accessibilityLabel={status.playing ? 'توقف موقت' : 'ادامه پخش'}>
          <Text style={styles.playText}>{status.playing ? 'Ⅱ' : '▶'}</Text>
        </Pressable>
        <View style={styles.songInfo}>
          <Text numberOfLines={1} style={styles.songTitle}>{currentSong.title}</Text>
          <Text numberOfLines={1} style={styles.songArtist}>
            {currentSong.singer?.name ?? currentSong.subtitle ?? 'مونشید'}
            {status.isBuffering ? ' · در حال بارگذاری...' : ''}
          </Text>
        </View>
        {image ? <Image source={{ uri: image }} style={styles.cover} /> : (
          <View style={[styles.cover, styles.coverFallback]}><Text style={styles.coverIcon}>♫</Text></View>
        )}
      </View>
    </View>
  );
}

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const [currentSong, setCurrentSong] = useState<PlayableSong | null>(null);
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      shouldPlayInBackground: true,
    }).catch((error) => console.warn('Audio mode error:', error));
  }, []);

  const playSong = useCallback(async (song: PlayableSong) => {
    try {
      let audioPath = song.audio;

      // اگر API صفحه اصلی آدرس فایل صوتی را نفرستاده باشد،
      // آدرس آن را با API مستقل آهنگ دریافت می‌کنیم.
      if (!audioPath && song.id > 0) {
        const response = await fetch(`${SITE_URL}song-api.php?id=${song.id}`);
        if (!response.ok) throw new Error(`Song API Error: ${response.status}`);
        const data = await response.json();
        audioPath = data?.song?.audio ?? null;
      }

      if (!audioPath) {
        console.warn('Audio file not found for song:', song.title);
        return;
      }

      const audioUrl = resolveAudioUrl(audioPath);
      setCurrentSong({ ...song, audio: audioPath });
      player.replace(audioUrl);
      player.play();
    } catch (error) {
      console.error('Could not play song:', error);
    }
  }, [player]);

  const togglePlayback = useCallback(() => {
    if (status.playing) player.pause();
    else if (currentSong) player.play();
  }, [currentSong, player, status.playing]);

  const stopPlayback = useCallback(() => {
    player.pause();
    player.seekTo(0);
    setCurrentSong(null);
  }, [player]);

  const value = useMemo(() => ({
    currentSong,
    isPlaying: status.playing,
    isBuffering: status.isBuffering,
    playSong,
    togglePlayback,
    stopPlayback,
  }), [currentSong, status.playing, status.isBuffering, playSong, togglePlayback, stopPlayback]);

  return (
    <AudioPlayerContext.Provider value={value}>
      <View style={styles.root}>
        <View style={styles.screen}>{children}</View>
        <MiniPlayer
          player={player}
          currentSong={currentSong}
          onToggle={togglePlayback}
          onStop={stopPlayback}
        />
      </View>
    </AudioPlayerContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0d1b27' },
  screen: { flex: 1 },
  playerWrap: {
    backgroundColor: '#142634',
    borderTopWidth: 1,
    borderTopColor: '#294252',
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 9,
  },
  progressTrack: { height: 2, backgroundColor: '#294252', borderRadius: 2, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: 2, backgroundColor: '#37d6c0' },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stopButton: { width: 28, height: 36, alignItems: 'center', justifyContent: 'center' },
  stopText: { color: '#8295a5', fontSize: 24 },
  playButton: { width: 38, height: 38, borderRadius: 13, backgroundColor: '#193d43', alignItems: 'center', justifyContent: 'center' },
  playText: { color: '#37d6c0', fontSize: 16, fontWeight: '800' },
  songInfo: { flex: 1, alignItems: 'flex-end' },
  songTitle: { color: '#fff', fontSize: 12, fontWeight: '700' },
  songArtist: { color: '#8295a5', fontSize: 10, marginTop: 4 },
  cover: { width: 42, height: 42, borderRadius: 9, backgroundColor: '#233b4b' },
  coverFallback: { alignItems: 'center', justifyContent: 'center' },
  coverIcon: { color: '#37d6c0', fontSize: 22 },
});
