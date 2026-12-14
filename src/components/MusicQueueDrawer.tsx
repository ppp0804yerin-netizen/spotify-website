import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CloudRain,
  Coffee,
  Disc3,
  Gauge,
  Heart,
  Keyboard,
  ListMusic,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  Sliders,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { AmbientMode, PlaybackSpeed, RepeatMode, Track } from '../types';

export type QueueDrawerTab = 'queue' | 'liked' | 'studio';

interface MusicQueueDrawerProps {
  isOpen: boolean;
  activeTab: QueueDrawerTab;
  onChangeTab: (tab: QueueDrawerTab) => void;
  onClose: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  likedTracks: Track[];
  isShuffle: boolean;
  repeatMode: RepeatMode;
  autoPlayNext: boolean;
  playbackSpeed: PlaybackSpeed;
  ambientMode: AmbientMode;
  ambientVolume: number;
  sleepTimerMode: 'off' | 'end_of_track' | 'timed';
  sleepRemainingSec: number | null;
  onTogglePlay: () => void;
  onPlayTrack: (track: Track) => void;
  onRemoveFromQueue: (index: number) => void;
  onMoveQueueItem: (fromIndex: number, direction: 'up' | 'down') => void;
  onClearQueue: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleAutoPlayNext: () => void;
  onToggleLike: (track: Track) => void;
  onPlayLikedAll: (shuffle?: boolean) => void;
  onChangePlaybackSpeed: (speed: PlaybackSpeed) => void;
  onChangeAmbientMode: (mode: AmbientMode) => void;
  onChangeAmbientVolume: (vol: number) => void;
  onSetSleepTimer: (preset: 'off' | 'end_of_track' | 60 | 300 | 900) => void;
}

const SPEED_OPTIONS: { value: PlaybackSpeed; label: string; desc: string }[] = [
  { value: 0.85, label: '0.85x', desc: '칠·느긋하게' },
  { value: 1, label: '1.0x', desc: '원속도' },
  { value: 1.15, label: '1.15x', desc: '업템포' },
];

const AMBIENT_OPTIONS: {
  id: AmbientMode;
  label: string;
  desc: string;
  icon: 'off' | 'rain' | 'vinyl' | 'cafe';
}[] = [
  { id: 'off', label: '끔', desc: '원음만', icon: 'off' },
  { id: 'rain', label: '빗소리', desc: '창가 빗방울', icon: 'rain' },
  { id: 'vinyl', label: '바이닐', desc: '따뜻한 LP 잡음', icon: 'vinyl' },
  { id: 'cafe', label: '심야 카페', desc: '라운지 공간음', icon: 'cafe' },
];

const KEYBOARD_SHORTCUTS: { key: string; desc: string }[] = [
  { key: 'Space', desc: '재생 / 일시정지' },
  { key: '← / →', desc: '5초 뒤로 / 앞으로' },
  { key: '↑ / ↓', desc: '음량 올리기 / 내리기' },
  { key: 'N / P', desc: '다음 곡 / 이전 곡' },
  { key: 'M', desc: '음소거 전환' },
  { key: 'F', desc: '현재 곡 좋아요 토글' },
  { key: 'L', desc: '가상 가사 패널 열기/닫기' },
  { key: 'Q', desc: '대기열 · 믹서 열기/닫기' },
  { key: '/', desc: '차트 검색창 바로 입력' },
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const MusicQueueDrawer: React.FC<MusicQueueDrawerProps> = ({
  isOpen,
  activeTab,
  onChangeTab,
  onClose,
  currentTrack,
  isPlaying,
  queue,
  likedTracks,
  isShuffle,
  repeatMode,
  autoPlayNext,
  playbackSpeed,
  ambientMode,
  ambientVolume,
  sleepTimerMode,
  sleepRemainingSec,
  onTogglePlay,
  onPlayTrack,
  onRemoveFromQueue,
  onMoveQueueItem,
  onClearQueue,
  onToggleShuffle,
  onCycleRepeat,
  onToggleAutoPlayNext,
  onToggleLike,
  onPlayLikedAll,
  onChangePlaybackSpeed,
  onChangeAmbientMode,
  onChangeAmbientVolume,
  onSetSleepTimer,
}) => {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  if (!isOpen) return null;

  const renderTrackThumb = (track: Track, sizeClass = 'w-10 h-10') => {
    const showCover = Boolean(track.coverUrl) && !failedImages[track.rank];
    return (
      <div
        className={`${sizeClass} rounded-lg bg-gradient-to-br ${track.bgGradient} shrink-0 overflow-hidden flex items-center justify-center text-xs font-extrabold text-white`}
      >
        {showCover ? (
          <img
            src={track.coverUrl}
            alt={track.title}
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, [track.rank]: true }))}
            className="w-full h-full object-cover"
          />
        ) : (
          track.rank
        )}
      </div>
    );
  };

  const renderAmbientIcon = (icon: 'off' | 'rain' | 'vinyl' | 'cafe', active: boolean) => {
    const cls = `w-4 h-4 shrink-0 ${active ? 'text-black' : 'text-[#1ED760]'}`;
    if (icon === 'rain') return <CloudRain className={cls} />;
    if (icon === 'vinyl') return <Disc3 className={cls} />;
    if (icon === 'cafe') return <Coffee className={cls} />;
    return <Volume2 className={cls} />;
  };

  return (
    <section
      aria-label="재생 대기열, 좋아요 보관함 및 사운드 편의 도구"
      className="fixed bottom-[74px] sm:bottom-20 right-3 sm:right-6 z-[45] rounded-3xl bg-[#161616]/96 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 w-[calc(100vw-1.5rem)] sm:w-[420px] h-[min(68vh,560px)]"
    >
      {/* Header & Tabs */}
      <div className="px-4 pt-4 pb-3 border-b border-white/10 bg-black/35">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <ListMusic className="w-4 h-4 text-[#1ED760] shrink-0" />
            <h3 className="text-sm font-extrabold text-white truncate">
              뮤직 스페이스 · 재생 편의
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="뮤직 스페이스 닫기"
            className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Control Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/8">
          <button
            type="button"
            onClick={() => onChangeTab('queue')}
            className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
              activeTab === 'queue'
                ? 'bg-[#1ED760] text-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <span>대기열</span>
            <span className="tabular-nums opacity-80">{queue.length}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('liked')}
            className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
              activeTab === 'liked'
                ? 'bg-[#1ED760] text-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <span>좋아요</span>
            <span className="tabular-nums opacity-80">{likedTracks.length}</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('studio')}
            className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 ${
              activeTab === 'studio'
                ? 'bg-[#1ED760] text-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 shrink-0" />
            <span>사운드·타이머</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
        {/* TAB 1: QUEUE */}
        {activeTab === 'queue' && (
          <>
            {/* Playback Modes Bar */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onToggleShuffle}
                className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  isShuffle
                    ? 'bg-[#1ED760]/15 border-[#1ED760]/50 text-[#1ED760]'
                    : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5 shrink-0" />
                <span>{isShuffle ? '셔플 켜짐' : '셔플 끔'}</span>
              </button>

              <button
                type="button"
                onClick={onCycleRepeat}
                className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  repeatMode !== 'off'
                    ? 'bg-[#1ED760]/15 border-[#1ED760]/50 text-[#1ED760]'
                    : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                }`}
              >
                {repeatMode === 'one' ? (
                  <Repeat1 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Repeat className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {repeatMode === 'one'
                    ? '1곡 반복'
                    : repeatMode === 'all'
                    ? '전체 반복'
                    : '반복 끔'}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleAutoPlayNext}
                className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  autoPlayNext
                    ? 'bg-[#1ED760]/15 border-[#1ED760]/50 text-[#1ED760]'
                    : 'bg-white/[0.03] border-white/10 text-white/70 hover:text-white'
                }`}
              >
                <span>{autoPlayNext ? '자동 이어듣기' : '1곡 후 멈춤'}</span>
              </button>
            </div>

            {/* Now Playing */}
            {currentTrack && (
              <div>
                <div className="text-[11px] font-bold text-white/50 mb-2">지금 재생 중</div>
                <div className="p-2.5 rounded-2xl bg-[#1ED760]/10 border border-[#1ED760]/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {renderTrackThumb(currentTrack, 'w-11 h-11')}
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#1ED760] truncate">
                        {currentTrack.title}
                      </div>
                      <div className="text-[11px] text-white/65 truncate mt-0.5 tabular-nums">
                        {currentTrack.artist} · TOP {currentTrack.rank}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? '일시정지' : '재생'}
                    className="w-8 h-8 rounded-full bg-[#1ED760] text-black flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition-transform"
                  >
                    {isPlaying ? (
                      <Pause className="w-3.5 h-3.5 fill-black" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-black translate-x-0.5" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Up Next Queue */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-white/50 tabular-nums">
                  다음 재생 목록 ({queue.length}곡)
                </span>
                {queue.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearQueue}
                    className="text-[11px] font-semibold text-white/55 hover:text-rose-400 transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>모두 비우기</span>
                  </button>
                )}
              </div>

              {queue.length === 0 ? (
                <div className="py-8 px-4 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
                  <p className="text-xs font-semibold text-white/75 mb-1">
                    대기열에 담은 곡이 없습니다
                  </p>
                  <p className="text-[11px] text-white/45 leading-relaxed break-keep">
                    실시간 차트에서 <strong className="text-white/75">+ 대기열</strong> 버튼을 누르거나 무드 프리셋을 선택해 바로 담아보세요.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {queue.map((track, idx) => (
                    <div
                      key={`${track.id}-q-${idx}`}
                      className="group p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/6 flex items-center justify-between gap-2 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <span className="w-4 text-[11px] font-mono text-white/40 tabular-nums shrink-0 text-center">
                          {idx + 1}
                        </span>
                        {renderTrackThumb(track, 'w-9 h-9')}
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white group-hover:text-[#1ED760] truncate">
                            {track.title}
                          </div>
                          <div className="text-[11px] text-white/55 truncate">
                            {track.artist} · {track.bpm} BPM
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onMoveQueueItem(idx, 'up')}
                          disabled={idx === 0}
                          aria-label="위로 이동"
                          className="p-1.5 rounded-lg text-white/45 hover:text-white disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onMoveQueueItem(idx, 'down')}
                          disabled={idx === queue.length - 1}
                          aria-label="아래로 이동"
                          className="p-1.5 rounded-lg text-white/45 hover:text-white disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFromQueue(idx)}
                          aria-label="대기열에서 제거"
                          className="p-1.5 rounded-lg text-white/45 hover:text-rose-400 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: LIKED TRACKS */}
        {activeTab === 'liked' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs text-white/65 tabular-nums">
                저장된 좋아요 곡 <strong className="text-white">{likedTracks.length}곡</strong>
              </div>
              {likedTracks.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPlayLikedAll(false)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black text-[11px] font-extrabold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 fill-black" />
                    <span>전체 듣기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPlayLikedAll(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Shuffle className="w-3 h-3 text-[#1ED760]" />
                    <span>셔플</span>
                  </button>
                </div>
              )}
            </div>

            {likedTracks.length === 0 ? (
              <div className="py-10 px-4 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
                <Heart className="w-7 h-7 text-white/25 mx-auto mb-2.5" />
                <p className="text-xs font-semibold text-white/75 mb-1">
                  아직 좋아요한 곡이 없습니다
                </p>
                <p className="text-[11px] text-white/45 leading-relaxed break-keep">
                  플레이어나 차트 목록에서 하트 아이콘(또는 단축키 F)을 눌러 나만의 보관함에 저장해 보세요.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {likedTracks.map((track) => {
                  const isCurrent = currentTrack?.rank === track.rank;
                  return (
                    <div
                      key={`liked-${track.rank}`}
                      className={`p-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                        isCurrent
                          ? 'bg-[#1ED760]/12 border-[#1ED760]/40'
                          : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/6'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onPlayTrack(track)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <span className="w-6 text-[11px] font-bold text-[#1ED760] tabular-nums shrink-0 text-center">
                          {track.rank}위
                        </span>
                        {renderTrackThumb(track, 'w-9 h-9')}
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs font-bold truncate ${
                              isCurrent ? 'text-[#1ED760]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </div>
                          <div className="text-[11px] text-white/55 truncate">
                            {track.artist} · {track.genre}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleLike(track)}
                        aria-label="좋아요 해제"
                        className="p-2 rounded-full text-[#1ED760] hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-[#1ED760]" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* TAB 3: SOUND STUDIO, SLEEP TIMER & SHORTCUTS */}
        {activeTab === 'studio' && (
          <div className="space-y-4">
            {/* Playback Speed */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Gauge className="w-4 h-4 text-[#1ED760]" />
                  <span>재생 템포 / 속도</span>
                </div>
                <span className="text-[11px] font-bold text-[#1ED760] tabular-nums">
                  {playbackSpeed}x
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {SPEED_OPTIONS.map((opt) => {
                  const active = playbackSpeed === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangePlaybackSpeed(opt.value)}
                      className={`py-2 px-2 rounded-xl border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1ED760] border-[#1ED760] text-black'
                          : 'bg-black/30 border-white/8 text-white/80 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-extrabold tabular-nums">{opt.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-black/75 font-semibold' : 'text-white/45'
                        }`}
                      >
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real-time Ambient Soundscape Layer */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <CloudRain className="w-4 h-4 text-[#1ED760]" />
                  <span>배경 앰비언트 믹서</span>
                </div>
                <span className="text-[11px] text-white/55">음악과 동시 블렌딩</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {AMBIENT_OPTIONS.map((opt) => {
                  const active = ambientMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeAmbientMode(opt.id)}
                      className={`px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-2 ${
                        active
                          ? 'bg-[#1ED760] border-[#1ED760] text-black'
                          : 'bg-black/30 border-white/8 text-white/80 hover:text-white'
                      }`}
                    >
                      {renderAmbientIcon(opt.icon, active)}
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold leading-snug">{opt.label}</div>
                        <div
                          className={`text-[11px] leading-snug ${
                            active ? 'text-black/75 font-semibold' : 'text-white/45'
                          }`}
                        >
                          {opt.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {ambientMode !== 'off' && (
                <div className="mt-3 pt-3 border-t border-white/8 flex items-center gap-3">
                  <span className="text-[11px] font-semibold text-white/70 whitespace-nowrap">
                    배경음 크기
                  </span>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={ambientVolume}
                    onChange={(e) => onChangeAmbientVolume(parseFloat(e.target.value))}
                    aria-label="배경 앰비언트 음량 조절"
                    className="flex-1 accent-[#1ED760] cursor-pointer h-1.5"
                  />
                  <span className="text-[11px] font-mono text-[#1ED760] tabular-nums w-9 text-right">
                    {Math.round(ambientVolume * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* Sleep Timer */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Moon className="w-4 h-4 text-[#1ED760]" />
                  <span>취침 타이머</span>
                </div>
                <span className="text-[11px] font-bold text-[#1ED760] tabular-nums">
                  {sleepTimerMode === 'end_of_track'
                    ? '현재 곡 종료 시 정지'
                    : sleepTimerMode === 'timed' && sleepRemainingSec !== null
                    ? `${formatTimer(sleepRemainingSec)} 후 정지`
                    : '비활성'}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    { id: 'off', label: '끔' },
                    { id: 'end_of_track', label: '곡 끝' },
                    { id: 60, label: '1분' },
                    { id: 300, label: '5분' },
                    { id: 900, label: '15분' },
                  ] as const
                ).map((item) => {
                  const isSelected =
                    (item.id === 'off' && sleepTimerMode === 'off') ||
                    (item.id === 'end_of_track' && sleepTimerMode === 'end_of_track') ||
                    (typeof item.id === 'number' &&
                      sleepTimerMode === 'timed' &&
                      sleepRemainingSec !== null &&
                      Math.abs(sleepRemainingSec - item.id) <= item.id &&
                      ((item.id === 60 && sleepRemainingSec <= 60) ||
                        (item.id === 300 && sleepRemainingSec > 60 && sleepRemainingSec <= 300) ||
                        (item.id === 900 && sleepRemainingSec > 300)));
                  return (
                    <button
                      key={String(item.id)}
                      type="button"
                      onClick={() => onSetSleepTimer(item.id)}
                      className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#1ED760] text-black'
                          : 'bg-black/30 text-white/70 hover:text-white border border-white/8'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Keyboard Shortcuts Cheat Sheet */}
            <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/8">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white mb-2.5">
                <Keyboard className="w-4 h-4 text-[#1ED760]" />
                <span>키보드 단축키</span>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {KEYBOARD_SHORTCUTS.map((sc) => (
                  <div
                    key={sc.key}
                    className="flex items-center justify-between text-[11px] py-0.5"
                  >
                    <span className="text-white/65">{sc.desc}</span>
                    <kbd className="px-2 py-0.5 rounded bg-black/50 border border-white/15 font-mono text-white/90 text-[11px]">
                      {sc.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
