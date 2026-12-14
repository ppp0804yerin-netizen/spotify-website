import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { GNB } from './components/GNB';
import { Hero } from './components/Hero';
import { CoreFeatures } from './components/CoreFeatures';
import { TrendingMarquee } from './components/TrendingMarquee';
import { PricingSection } from './components/PricingSection';
import { BottomCTA } from './components/BottomCTA';
import { FatFooter } from './components/FatFooter';
import { AudioPlayerDock } from './components/AudioPlayerDock';
import { LyricsPanel } from './components/LyricsPanel';
import { MusicQueueDrawer, QueueDrawerTab } from './components/MusicQueueDrawer';
import { LoginModal } from './components/LoginModal';
import { TrialModal } from './components/TrialModal';
import { SupportChatbot } from './components/SupportChatbot';
import { AboutCreditsSection } from './components/AboutCreditsSection';
import { TRENDING_TRACKS } from './data/mockData';
import {
  AmbientMode,
  EqPreset,
  PageId,
  PlaybackSpeed,
  QualityMode,
  RepeatMode,
  Track,
} from './types';
import { audioEngine } from './utils/audioEngine';

const LIKED_STORAGE_KEY = 'spotify_demo_liked_ranks_v1';
const LAST_TRACK_STORAGE_KEY = 'spotify_demo_last_track_rank_v1';

function getPageFromHash(): PageId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '').trim();
  if (raw === 'features') return 'features';
  if (raw === 'chart' || raw === 'trending') return 'chart';
  if (raw === 'pricing') return 'pricing';
  if (raw === 'support' || raw === 'download') return 'support';
  return 'home';
}

function readStoredLikedRanks(): number[] {
  try {
    const raw = window.localStorage.getItem(LIKED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n) => typeof n === 'number' && n >= 1 && n <= 50);
  } catch {
    return [];
  }
}

function readStoredLastTrack(): Track | null {
  try {
    const raw = window.localStorage.getItem(LAST_TRACK_STORAGE_KEY);
    if (!raw) return null;
    const rank = Number(raw);
    return TRENDING_TRACKS.find((t) => t.rank === rank) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);
  const [focusedPlanId, setFocusedPlanId] = useState<string>('duo');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);
  const [isTrialModalOpen, setIsTrialModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('individual');

  // Audio Playback State (persists across page switches)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [lastTrack, setLastTrack] = useState<Track | null>(readStoredLastTrack);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [eqPreset, setEqPreset] = useState<EqPreset>('flat');
  const [qualityMode, setQualityMode] = useState<QualityMode>('lossless');
  const [volume, setVolume] = useState<number>(0.8);
  const [prevMuteVolume, setPrevMuteVolume] = useState<number>(0.8);

  // New Music & Convenience Features
  const [queue, setQueue] = useState<Track[]>([]);
  const [likedRanks, setLikedRanks] = useState<number[]>(readStoredLikedRanks);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [ambientMode, setAmbientMode] = useState<AmbientMode>('off');
  const [ambientVolume, setAmbientVolume] = useState<number>(0.35);
  const [sleepTimerMode, setSleepTimerMode] = useState<'off' | 'end_of_track' | 'timed'>('off');
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);

  // Floating Panels & Toast Feedback
  const [isLyricsOpen, setIsLyricsOpen] = useState(false);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [queueTab, setQueueTab] = useState<QueueDrawerTab>('queue');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingChatQuestion, setPendingChatQuestion] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  // Persist liked tracks and last played track in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedRanks));
    } catch {
      // Ignore storage quota errors
    }
  }, [likedRanks]);

  useEffect(() => {
    if (!currentTrack) return;
    setLastTrack(currentTrack);
    try {
      window.localStorage.setItem(LAST_TRACK_STORAGE_KEY, String(currentTrack.rank));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentTrack]);

  const likedTracks = useMemo(
    () =>
      likedRanks
        .map((rank) => TRENDING_TRACKS.find((t) => t.rank === rank))
        .filter((t): t is Track => Boolean(t)),
    [likedRanks]
  );

  const handleNavigate = useCallback((page: PageId) => {
    setActivePage(page);
    const nextHash = page === 'home' ? '#home' : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleScrollToCredits = useCallback(() => {
    if (window.location.hash !== '#credits') {
      window.history.pushState(null, '', '#credits');
    }
    requestAnimationFrame(() => {
      document.getElementById('credits')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const handleSelectPlanQuick = useCallback(
    (planId: string) => {
      setFocusedPlanId(planId);
      handleNavigate('pricing');
    },
    [handleNavigate]
  );

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash.replace('#', '').trim();
      if (h === 'credits' || h === 'about') {
        requestAnimationFrame(() => {
          document.getElementById('credits')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
      setActivePage(getPageFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    if (window.location.hash === '#credits' || window.location.hash === '#about') {
      syncFromHash();
    }
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleOpenTrial = (planId = 'individual') => {
    setSelectedPlanId(planId);
    setIsTrialModalOpen(true);
  };

  // Ref for stable onEnd execution without stale closures
  const onTrackNaturalEndRef = useRef<() => void>(() => {});

  const startTrackPlayback = useCallback((track: Track, openLyrics = false) => {
    audioEngine.play(
      track,
      (time, dur) => {
        setCurrentTime(time);
        setDuration(dur);
      },
      () => {
        onTrackNaturalEndRef.current();
      }
    );
    setCurrentTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);
    setIsChatOpen(false);
    if (openLyrics) {
      setIsQueueOpen(false);
      setIsLyricsOpen(true);
    }
  }, []);

  const handlePlayTrack = useCallback((track: Track) => {
    const isNowPlaying = audioEngine.togglePlay(
      track,
      (time, dur) => {
        setCurrentTime(time);
        setDuration(dur);
      },
      () => {
        onTrackNaturalEndRef.current();
      }
    );

    if (isNowPlaying) {
      setCurrentTrack(track);
      setIsPlaying(true);
      setCurrentTime(0);
      setIsChatOpen(false);
      setIsQueueOpen(false);
      setIsLyricsOpen(true);
    } else {
      setIsPlaying(false);
    }
  }, []);

  const handleQuickPreview = useCallback(() => {
    if (currentTrack) {
      handlePlayTrack(currentTrack);
      return;
    }
    const target = lastTrack || TRENDING_TRACKS[0];
    if (target) {
      handlePlayTrack(target);
    }
  }, [currentTrack, lastTrack, handlePlayTrack]);

  const handleTogglePlay = useCallback(() => {
    if (!currentTrack) return;
    handlePlayTrack(currentTrack);
  }, [currentTrack, handlePlayTrack]);

  const handlePrevTrack = useCallback(() => {
    if (!currentTrack) return;
    if (currentTime > 3) {
      audioEngine.seek(0);
      setCurrentTime(0);
      return;
    }
    const currentIndex = TRENDING_TRACKS.findIndex((t) => t.rank === currentTrack.rank);
    const prevIndex = currentIndex <= 0 ? TRENDING_TRACKS.length - 1 : currentIndex - 1;
    startTrackPlayback(TRENDING_TRACKS[prevIndex]);
  }, [currentTrack, currentTime, startTrackPlayback]);

  const handleNextTrack = useCallback(() => {
    if (!currentTrack) return;

    // Prioritize Up Next queue if available
    if (queue.length > 0) {
      const nextIndex = isShuffle ? Math.floor(Math.random() * queue.length) : 0;
      const nextFromQueue = queue[nextIndex];
      setQueue((prev) => prev.filter((_, i) => i !== nextIndex));
      startTrackPlayback(nextFromQueue);
      return;
    }

    if (isShuffle) {
      const candidates = TRENDING_TRACKS.filter((t) => t.rank !== currentTrack.rank);
      const randomTrack = candidates[Math.floor(Math.random() * candidates.length)] || TRENDING_TRACKS[0];
      startTrackPlayback(randomTrack);
      return;
    }

    const currentIndex = TRENDING_TRACKS.findIndex((t) => t.rank === currentTrack.rank);
    const nextIndex = (currentIndex + 1) % TRENDING_TRACKS.length;
    startTrackPlayback(TRENDING_TRACKS[nextIndex]);
  }, [currentTrack, queue, isShuffle, startTrackPlayback]);

  // Keep natural track end handler synchronized with latest state
  useEffect(() => {
    onTrackNaturalEndRef.current = () => {
      if (sleepTimerMode === 'end_of_track') {
        setIsPlaying(false);
        setSleepTimerMode('off');
        setSleepRemainingSec(null);
        showToast('설정한 취침 타이머에 따라 재생을 종료했습니다');
        return;
      }

      if (repeatMode === 'one' && currentTrack) {
        startTrackPlayback(currentTrack);
        return;
      }

      if (!autoPlayNext) {
        setIsPlaying(false);
        return;
      }

      if (queue.length > 0) {
        const nextIndex = isShuffle ? Math.floor(Math.random() * queue.length) : 0;
        const nextFromQueue = queue[nextIndex];
        setQueue((prev) => prev.filter((_, i) => i !== nextIndex));
        startTrackPlayback(nextFromQueue);
        return;
      }

      if (repeatMode === 'all' && currentTrack) {
        if (isShuffle) {
          const candidates = TRENDING_TRACKS.filter((t) => t.rank !== currentTrack.rank);
          const randomTrack = candidates[Math.floor(Math.random() * candidates.length)] || TRENDING_TRACKS[0];
          startTrackPlayback(randomTrack);
        } else {
          const idx = TRENDING_TRACKS.findIndex((t) => t.rank === currentTrack.rank);
          const nextIdx = (idx + 1) % TRENDING_TRACKS.length;
          startTrackPlayback(TRENDING_TRACKS[nextIdx]);
        }
        return;
      }

      setIsPlaying(false);
    };
  }, [
    sleepTimerMode,
    repeatMode,
    currentTrack,
    autoPlayNext,
    queue,
    isShuffle,
    startTrackPlayback,
    showToast,
  ]);

  // Sleep Timer countdown interval
  useEffect(() => {
    if (sleepTimerMode !== 'timed' || sleepRemainingSec === null) return;

    const timer = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          audioEngine.stop();
          audioEngine.setAmbientMode('off');
          setAmbientMode('off');
          setIsPlaying(false);
          setSleepTimerMode('off');
          showToast('취침 타이머가 종료되어 사운드를 멈췄습니다');
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [sleepTimerMode, sleepRemainingSec, showToast]);

  const handleSetSleepTimer = useCallback(
    (preset: 'off' | 'end_of_track' | 60 | 300 | 900) => {
      if (preset === 'off') {
        setSleepTimerMode('off');
        setSleepRemainingSec(null);
        showToast('취침 타이머를 해제했습니다');
      } else if (preset === 'end_of_track') {
        setSleepTimerMode('end_of_track');
        setSleepRemainingSec(null);
        showToast('현재 곡이 끝나면 재생이 멈춥니다');
      } else {
        setSleepTimerMode('timed');
        setSleepRemainingSec(preset);
        showToast(`${Math.round(preset / 60)}분 후 자동 정지로 설정했습니다`);
      }
    },
    [showToast]
  );

  const handleSeek = useCallback((time: number) => {
    audioEngine.seek(time);
    setCurrentTime(time);
  }, []);

  const handleSeekAndPlay = useCallback(
    (time: number) => {
      if (!currentTrack) return;
      audioEngine.seekAndPlay(
        currentTrack,
        time,
        (tickTime, dur) => {
          setCurrentTime(tickTime);
          setDuration(dur);
        },
        () => {
          onTrackNaturalEndRef.current();
        }
      );
      setIsPlaying(true);
      setCurrentTime(time);
    },
    [currentTrack]
  );

  const handleChangeEq = useCallback((preset: EqPreset) => {
    setEqPreset(preset);
    audioEngine.setEqPreset(preset);
  }, []);

  const handleChangeQualityMode = useCallback((mode: QualityMode) => {
    setQualityMode(mode);
    audioEngine.setQualityMode(mode);
  }, []);

  const handleChangeVolume = useCallback((vol: number) => {
    setVolume(vol);
    audioEngine.setVolume(vol);
  }, []);

  const handleChangePlaybackSpeed = useCallback(
    (speed: PlaybackSpeed) => {
      setPlaybackSpeed(speed);
      audioEngine.setPlaybackSpeed(speed);
      showToast(`재생 속도를 ${speed}x로 변경했습니다`);
    },
    [showToast]
  );

  const handleChangeAmbientMode = useCallback(
    (mode: AmbientMode) => {
      setAmbientMode(mode);
      audioEngine.setAmbientMode(mode);
      const label =
        mode === 'rain'
          ? '빗소리 앰비언트 ON'
          : mode === 'vinyl'
          ? '바이닐 앰비언트 ON'
          : mode === 'cafe'
          ? '심야 카페 앰비언트 ON'
          : '배경 앰비언트 OFF';
      showToast(label);
    },
    [showToast]
  );

  const handleChangeAmbientVolume = useCallback((vol: number) => {
    setAmbientVolume(vol);
    audioEngine.setAmbientVolume(vol);
  }, []);

  const handleToggleLike = useCallback(
    (track: Track) => {
      setLikedRanks((prev) => {
        const exists = prev.includes(track.rank);
        const next = exists ? prev.filter((r) => r !== track.rank) : [track.rank, ...prev];
        showToast(
          exists ? `좋아요 해제: ${track.title}` : `보관함에 저장됨: ${track.title}`
        );
        return next;
      });
    },
    [showToast]
  );

  const handleAddToQueue = useCallback(
    (track: Track) => {
      setQueue((prev) => [...prev, track]);
      showToast(`대기열에 추가됨: ${track.title}`);
    },
    [showToast]
  );

  const handleQueueTracksAndPlay = useCallback(
    (tracks: Track[], shuffle = false) => {
      if (tracks.length === 0) return;
      const ordered = [...tracks];
      if (shuffle) {
        for (let i = ordered.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
        }
        setIsShuffle(true);
      }
      const [first, ...rest] = ordered;
      setQueue(rest);
      startTrackPlayback(first);
      showToast(`${tracks.length}곡 대기열 생성 · ${first.title} 재생`);
    },
    [startTrackPlayback, showToast]
  );

  const handleRemoveFromQueue = useCallback((index: number) => {
    setQueue((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleMoveQueueItem = useCallback((fromIndex: number, direction: 'up' | 'down') => {
    setQueue((prev) => {
      const targetIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      [copy[fromIndex], copy[targetIndex]] = [copy[targetIndex], copy[fromIndex]];
      return copy;
    });
  }, []);

  const handleClearQueue = useCallback(() => {
    setQueue([]);
    showToast('재생 대기열을 비웠습니다');
  }, [showToast]);

  const handleToggleShuffle = useCallback(() => {
    setIsShuffle((prev) => {
      const next = !prev;
      showToast(next ? '셔플 재생 켜짐' : '셔플 재생 꺼짐');
      return next;
    });
  }, [showToast]);

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next: RepeatMode = prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off';
      showToast(
        next === 'one'
          ? '한 곡 반복 재생'
          : next === 'all'
          ? '전체 반복 재생'
          : '반복 재생 꺼짐'
      );
      return next;
    });
  }, [showToast]);

  const handleOpenLikedDrawer = useCallback(() => {
    setIsLyricsOpen(false);
    setIsChatOpen(false);
    setQueueTab('liked');
    setIsQueueOpen(true);
  }, []);

  const handleClosePlayer = useCallback(() => {
    audioEngine.stop();
    audioEngine.setAmbientMode('off');
    setAmbientMode('off');
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
    setIsLyricsOpen(false);
    setIsQueueOpen(false);
    setSleepTimerMode('off');
    setSleepRemainingSec(null);
  }, []);

  const handleOpenChatWithQuestion = useCallback((question?: string) => {
    setIsLyricsOpen(false);
    setIsQueueOpen(false);
    if (question) {
      setPendingChatQuestion(question);
    }
    setIsChatOpen(true);
  }, []);

  // Global Keyboard Shortcuts (guarded against inputs/modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isLoginModalOpen || isTrialModalOpen) return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.code === 'Space' && currentTrack) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'ArrowRight' && currentTrack) {
        e.preventDefault();
        handleSeek(Math.min(duration || 30, currentTime + 5));
      } else if (e.key === 'ArrowLeft' && currentTrack) {
        e.preventDefault();
        handleSeek(Math.max(0, currentTime - 5));
      } else if (e.key === 'ArrowUp' && currentTrack) {
        e.preventDefault();
        handleChangeVolume(Math.min(1, Number((volume + 0.1).toFixed(2))));
      } else if (e.key === 'ArrowDown' && currentTrack) {
        e.preventDefault();
        handleChangeVolume(Math.max(0, Number((volume - 0.1).toFixed(2))));
      } else if ((e.key === 'n' || e.key === 'N') && currentTrack) {
        e.preventDefault();
        handleNextTrack();
      } else if ((e.key === 'p' || e.key === 'P') && currentTrack) {
        e.preventDefault();
        handlePrevTrack();
      } else if ((e.key === 'm' || e.key === 'M') && currentTrack) {
        e.preventDefault();
        if (volume > 0) {
          setPrevMuteVolume(volume);
          handleChangeVolume(0);
          showToast('음소거됨');
        } else {
          handleChangeVolume(prevMuteVolume || 0.8);
          showToast('음소거 해제');
        }
      } else if ((e.key === 'f' || e.key === 'F') && currentTrack) {
        e.preventDefault();
        handleToggleLike(currentTrack);
      } else if ((e.key === 'l' || e.key === 'L') && currentTrack) {
        e.preventDefault();
        setIsQueueOpen(false);
        setIsChatOpen(false);
        setIsLyricsOpen((prev) => !prev);
      } else if (e.key === 'q' || e.key === 'Q') {
        e.preventDefault();
        setIsLyricsOpen(false);
        setIsChatOpen(false);
        setIsQueueOpen((prev) => !prev);
      } else if (e.key === '/') {
        const searchEl = document.getElementById('chart-search-input') as HTMLInputElement | null;
        if (searchEl) {
          e.preventDefault();
          searchEl.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isLoginModalOpen,
    isTrialModalOpen,
    currentTrack,
    currentTime,
    duration,
    volume,
    prevMuteVolume,
    handleTogglePlay,
    handleSeek,
    handleChangeVolume,
    handleNextTrack,
    handlePrevTrack,
    handleToggleLike,
    showToast,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioEngine.stop();
      audioEngine.setAmbientMode('off');
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const isCurrentLiked = currentTrack ? likedRanks.includes(currentTrack.rank) : false;

  return (
    <div
      className={`min-h-screen bg-[#121212] text-white flex flex-col selection:bg-[#1ED760] selection:text-black ${
        currentTrack ? 'pb-20' : ''
      }`}
    >
      {/* Global Navigation Bar */}
      <GNB
        activePage={activePage}
        focusedPlanId={focusedPlanId}
        loggedInUser={loggedInUser}
        onNavigate={handleNavigate}
        onSelectPlanQuick={handleSelectPlanQuick}
        onScrollToCredits={handleScrollToCredits}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={() => setLoggedInUser(null)}
        onOpenTrial={() => handleOpenTrial('individual')}
      />

      {/* Non-blocking Convenience Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#181818]/95 backdrop-blur-xl border border-[#1ED760]/40 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-top-2 duration-150 whitespace-nowrap"
        >
          <span className="text-[#1ED760] mr-1.5">·</span>
          {toastMessage}
        </div>
      )}

      {/* Active Page View (No Vertical Scroll Required to Switch Sections) */}
      <main key={activePage} className="flex-1 animate-in fade-in duration-200">
        {activePage === 'home' && (
          <Hero
            onOpenTrial={() => handleOpenTrial('individual')}
            onQuickPreview={handleQuickPreview}
            onSelectTrack={handlePlayTrack}
            onNavigate={handleNavigate}
            onSelectPlanQuick={handleSelectPlanQuick}
            onOpenLikedDrawer={handleOpenLikedDrawer}
            currentTrack={currentTrack}
            lastTrack={lastTrack}
            likedCount={likedRanks.length}
            isPlaying={isPlaying}
          />
        )}

        {activePage === 'features' && (
          <CoreFeatures
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'chart' && (
          <TrendingMarquee
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            likedRanks={likedRanks}
            onPlayTrack={handlePlayTrack}
            onToggleLike={handleToggleLike}
            onAddToQueue={handleAddToQueue}
            onQueueTracksAndPlay={handleQueueTracksAndPlay}
            onOpenTrial={() => handleOpenTrial('individual')}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'pricing' && (
          <PricingSection
            focusedPlanId={focusedPlanId}
            onSelectPlan={(planId) => handleOpenTrial(planId)}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'support' && (
          <>
            <BottomCTA
              onOpenTrial={() => handleOpenTrial('individual')}
              onNavigate={handleNavigate}
              onOpenChatWithQuestion={handleOpenChatWithQuestion}
            />
            <FatFooter onNavigate={handleNavigate} />
          </>
        )}
      </main>

      {/* Bottom About & Credits Section */}
      <AboutCreditsSection />

      {/* Floating Queue, Liked Library & Sound Studio Drawer */}
      <MusicQueueDrawer
        isOpen={isQueueOpen}
        activeTab={queueTab}
        onChangeTab={setQueueTab}
        onClose={() => setIsQueueOpen(false)}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        queue={queue}
        likedTracks={likedTracks}
        isShuffle={isShuffle}
        repeatMode={repeatMode}
        autoPlayNext={autoPlayNext}
        playbackSpeed={playbackSpeed}
        ambientMode={ambientMode}
        ambientVolume={ambientVolume}
        sleepTimerMode={sleepTimerMode}
        sleepRemainingSec={sleepRemainingSec}
        onTogglePlay={handleTogglePlay}
        onPlayTrack={(t) => startTrackPlayback(t)}
        onRemoveFromQueue={handleRemoveFromQueue}
        onMoveQueueItem={handleMoveQueueItem}
        onClearQueue={handleClearQueue}
        onToggleShuffle={handleToggleShuffle}
        onCycleRepeat={handleCycleRepeat}
        onToggleAutoPlayNext={() => {
          setAutoPlayNext((prev) => {
            const next = !prev;
            showToast(next ? '자동 이어듣기 켜짐' : '1곡 재생 후 정지');
            return next;
          });
        }}
        onToggleLike={handleToggleLike}
        onPlayLikedAll={(shuffle) => handleQueueTracksAndPlay(likedTracks, shuffle)}
        onChangePlaybackSpeed={handleChangePlaybackSpeed}
        onChangeAmbientMode={handleChangeAmbientMode}
        onChangeAmbientVolume={handleChangeAmbientVolume}
        onSetSleepTimer={handleSetSleepTimer}
      />

      {/* Floating Lyrics & Fullscreen Mood Stage Panel */}
      <LyricsPanel
        track={currentTrack}
        isOpen={isLyricsOpen}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        eqPreset={eqPreset}
        qualityMode={qualityMode}
        onTogglePlay={handleTogglePlay}
        onSeekAndPlay={handleSeekAndPlay}
        onPrevTrack={handlePrevTrack}
        onNextTrack={handleNextTrack}
        onChangeEq={handleChangeEq}
        onChangeQualityMode={handleChangeQualityMode}
        onClose={() => setIsLyricsOpen(false)}
        onOpenTrial={() => handleOpenTrial('individual')}
      />

      {/* Floating Bottom Pro Audio Player Dock with Queue, Like, Shuffle/Repeat, EQ & Volume */}
      {currentTrack && (
        <AudioPlayerDock
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          eqPreset={eqPreset}
          qualityMode={qualityMode}
          volume={volume}
          isLyricsOpen={isLyricsOpen}
          isQueueOpen={isQueueOpen}
          queueCount={queue.length}
          isLiked={isCurrentLiked}
          isShuffle={isShuffle}
          repeatMode={repeatMode}
          hasActiveSleepOrAmbient={sleepTimerMode !== 'off' || ambientMode !== 'off'}
          onToggleLyrics={() => {
            setIsLyricsOpen((prev) => {
              const next = !prev;
              if (next) {
                setIsChatOpen(false);
                setIsQueueOpen(false);
              }
              return next;
            });
          }}
          onToggleQueue={() => {
            setIsQueueOpen((prev) => {
              const next = !prev;
              if (next) {
                setIsChatOpen(false);
                setIsLyricsOpen(false);
              }
              return next;
            });
          }}
          onToggleLike={() => handleToggleLike(currentTrack)}
          onToggleShuffle={handleToggleShuffle}
          onCycleRepeat={handleCycleRepeat}
          onTogglePlay={handleTogglePlay}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          onSeek={handleSeek}
          onChangeEq={handleChangeEq}
          onChangeQualityMode={handleChangeQualityMode}
          onChangeVolume={handleChangeVolume}
          onClose={handleClosePlayer}
          onOpenTrial={() => handleOpenTrial('individual')}
        />
      )}

      {/* AI Support Chatbot Assistant */}
      <SupportChatbot
        isOpen={isChatOpen}
        hasPlayerDock={Boolean(currentTrack)}
        activePage={activePage}
        currentTrack={currentTrack}
        pendingQuestion={pendingChatQuestion}
        onConsumePendingQuestion={() => setPendingChatQuestion(null)}
        onToggle={() => {
          setIsChatOpen((prev) => {
            const next = !prev;
            if (next) {
              setIsLyricsOpen(false);
              setIsQueueOpen(false);
            }
            return next;
          });
        }}
        onClose={() => setIsChatOpen(false)}
        onNavigate={handleNavigate}
        onOpenLogin={() => {
          setIsChatOpen(false);
          setIsLoginModalOpen(true);
        }}
        onOpenTrial={() => {
          setIsChatOpen(false);
          handleOpenTrial('individual');
        }}
      />

      {/* Interactive Spotify Login & Find ID/Password Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(userId) => setLoggedInUser(userId)}
        onSwitchToTrial={() => handleOpenTrial('individual')}
      />

      {/* Interactive 1-Month Free Trial Subscription Modal */}
      <TrialModal
        isOpen={isTrialModalOpen}
        initialPlanId={selectedPlanId}
        onClose={() => setIsTrialModalOpen(false)}
      />
    </div>
  );
}
