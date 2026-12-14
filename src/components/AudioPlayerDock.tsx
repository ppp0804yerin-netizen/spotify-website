import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  Heart,
  ListMusic,
  MicVocal,
  Moon,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EqPreset, QualityMode, RepeatMode, Track } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface AudioPlayerDockProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  eqPreset: EqPreset;
  qualityMode: QualityMode;
  volume: number;
  isLyricsOpen: boolean;
  isQueueOpen: boolean;
  queueCount: number;
  isLiked: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  hasActiveSleepOrAmbient: boolean;
  onToggleLyrics: () => void;
  onToggleQueue: () => void;
  onToggleLike: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (time: number) => void;
  onChangeEq: (preset: EqPreset) => void;
  onChangeQualityMode: (mode: QualityMode) => void;
  onChangeVolume: (vol: number) => void;
  onClose: () => void;
  onOpenTrial: () => void;
}

const EQ_OPTIONS: { id: EqPreset; label: string }[] = [
  { id: 'flat', label: 'Original' },
  { id: 'bass', label: 'Bass+' },
  { id: 'vocal', label: 'Vocal' },
  { id: 'spatial', label: 'Spatial 3D' },
];

export const AudioPlayerDock: React.FC<AudioPlayerDockProps> = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  eqPreset,
  qualityMode,
  volume,
  isLyricsOpen,
  isQueueOpen,
  queueCount,
  isLiked,
  isShuffle,
  repeatMode,
  hasActiveSleepOrAmbient,
  onToggleLyrics,
  onToggleQueue,
  onToggleLike,
  onToggleShuffle,
  onCycleRepeat,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onChangeEq,
  onChangeQualityMode,
  onChangeVolume,
  onClose,
  onOpenTrial,
}) => {
  const [freqBars, setFreqBars] = useState<number[]>([15, 25, 40, 60, 45, 30, 20, 10]);
  const [imgError, setImgError] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.8);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [currentTrack?.rank]);

  useEffect(() => {
    if (!isPlaying) {
      setFreqBars([8, 12, 16, 20, 16, 12, 8, 4]);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    const updateBars = () => {
      const data = audioEngine.getAnalyserData();
      if (data && data.length >= 8) {
        const sampled = [
          Math.max(12, (data[1] / 255) * 100),
          Math.max(16, (data[3] / 255) * 100),
          Math.max(22, (data[5] / 255) * 100),
          Math.max(30, (data[8] / 255) * 100),
          Math.max(25, (data[12] / 255) * 100),
          Math.max(18, (data[16] / 255) * 100),
          Math.max(14, (data[20] / 255) * 100),
          Math.max(10, (data[24] / 255) * 100),
        ];
        setFreqBars(sampled);
      }
      animationRef.current = requestAnimationFrame(updateBars);
    };

    animationRef.current = requestAnimationFrame(updateBars);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  if (!currentTrack) return null;

  const progressPercent = Math.min(100, (currentTime / (duration || 30)) * 100);

  const formatSec = (sec: number) => {
    const s = Math.floor(sec);
    return `0:${s < 10 ? '0' : ''}${s}`;
  };

  const handleBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * (duration || 30));
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      onChangeVolume(0);
    } else {
      onChangeVolume(prevVolume || 0.8);
    }
  };

  return (
    <aside
      aria-label="재생 중인 오디오 플레이어"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#181818]/95 backdrop-blur-xl border-t border-white/10 px-3 sm:px-4 md:px-6 py-3 shadow-2xl transition-all duration-300 animate-in slide-in-from-bottom"
    >
      {/* Clickable Interactive Seek Progress Bar */}
      <div
        onClick={handleBarClick}
        role="slider"
        aria-label="재생 위치 이동"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration || 30)}
        aria-valuenow={Math.round(currentTime)}
        tabIndex={0}
        className="absolute top-0 left-0 right-0 h-1.5 hover:h-2.5 bg-white/10 cursor-pointer transition-all group"
      >
        <div
          className="h-full bg-[#1ED760] transition-all duration-100 ease-linear shadow-[0_0_8px_#1ED760] relative"
          style={{ width: `${progressPercent}%` }}
        >
          <span className="w-3 h-3 rounded-full bg-white shadow-md absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Track Information + Like Button */}
        <div className="flex items-center gap-2 min-w-0 flex-1 max-w-[235px] md:max-w-[280px]">
          <button
            type="button"
            onClick={onToggleLyrics}
            className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 text-left cursor-pointer group"
          >
            <div
              className={`w-11 h-11 md:w-12 md:h-12 rounded-lg bg-gradient-to-br ${currentTrack.bgGradient} flex-shrink-0 flex items-center justify-center font-black text-white text-base shadow-md relative overflow-hidden ${
                isPlaying ? 'ring-2 ring-[#1ED760]/70' : ''
              }`}
            >
              {currentTrack.coverUrl && !imgError ? (
                <img
                  src={currentTrack.coverUrl}
                  alt={`${currentTrack.title} - ${currentTrack.artist} 앨범 커버`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                currentTrack.rank
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white group-hover:text-[#1ED760] transition-colors truncate flex items-center gap-1.5">
                <span className="truncate">{currentTrack.title}</span>
                <span className="text-[11px] text-[#1ED760] font-semibold shrink-0 hidden sm:inline tabular-nums">
                  TOP {currentTrack.rank}
                </span>
              </div>
              <div className="text-xs text-white/60 truncate mt-0.5 tabular-nums">
                {currentTrack.artist} · {currentTrack.bpm} BPM
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleLike}
            aria-label={isLiked ? '좋아요 해제' : '좋아요 저장'}
            title={isLiked ? '보관함에서 제거 (F)' : '내 보관함에 저장 (F)'}
            className={`p-1.5 rounded-full transition-colors cursor-pointer shrink-0 ${
              isLiked
                ? 'text-[#1ED760] hover:bg-white/10'
                : 'text-white/45 hover:text-white hover:bg-white/10'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#1ED760]' : ''}`} />
          </button>
        </div>

        {/* Center: Shuffle, Prev, Play, Next, Repeat, Time & Visualizer */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden lg:flex items-end gap-1 h-7 px-3 py-1 bg-black/40 rounded-lg border border-white/5">
            {freqBars.map((height, i) => (
              <span
                key={i}
                className="w-1 bg-[#1ED760] rounded-full transition-all duration-75"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-label={isShuffle ? '셔플 끄기' : '셔플 켜기'}
              title={isShuffle ? '셔플 켜짐' : '셔플 끔'}
              className={`hidden sm:inline-flex p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer ${
                isShuffle ? 'text-[#1ED760]' : 'text-white/50 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onPrevTrack}
              aria-label="이전 곡"
              title="이전 곡 (P)"
              className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#1ED760] text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-md hover:shadow-lg hover:shadow-[#1ED760]/30 cursor-pointer"
              aria-label={isPlaying ? '일시 정지' : '재생'}
              title="재생 / 일시정지 (Space)"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-black fill-black" />
              ) : (
                <Play className="w-5 h-5 text-black fill-black translate-x-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextTrack}
              aria-label="다음 곡"
              title="다음 곡 (N)"
              className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onCycleRepeat}
              aria-label="반복 모드 전환"
              title={
                repeatMode === 'one'
                  ? '한 곡 반복'
                  : repeatMode === 'all'
                  ? '전체 반복'
                  : '반복 끔'
              }
              className={`hidden sm:inline-flex p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer ${
                repeatMode !== 'off' ? 'text-[#1ED760]' : 'text-white/50 hover:text-white'
              }`}
            >
              {repeatMode === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="hidden sm:block text-xs font-mono text-white/70 tabular-nums whitespace-nowrap">
            {formatSec(currentTime)} <span className="text-white/30">/</span> {formatSec(duration)}
          </div>
        </div>

        {/* Right: Quality A/B, EQ Presets, Volume, Queue, Lyrics & Close */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Live Sound Quality A/B Switch */}
          <div
            className="hidden md:flex items-center bg-black/45 p-1 rounded-lg border border-white/10"
            title="일반 128kbps 스트리밍 vs 24-bit 무손실 사운드 실시간 A/B 비교"
          >
            <AudioLines className="w-3.5 h-3.5 text-[#1ED760] mx-1.5 shrink-0" />
            <button
              type="button"
              onClick={() => onChangeQualityMode('standard')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                qualityMode === 'standard'
                  ? 'bg-white/20 text-white'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              128k 일반
            </button>
            <button
              type="button"
              onClick={() => onChangeQualityMode('lossless')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                qualityMode === 'lossless'
                  ? 'bg-[#1ED760] text-black'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              24-bit 원음
            </button>
          </div>

          {/* Interactive Live EQ Mode Selector */}
          <div className="hidden xl:flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
            <Sliders className="w-3.5 h-3.5 text-[#1ED760] mx-1.5 shrink-0" />
            {EQ_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeEq(opt.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  eqPreset === opt.id
                    ? 'bg-[#1ED760] text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Volume Control */}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={volume === 0 ? '음소거 해제' : '음소거'}
              title="음소거 전환 (M)"
              className="text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 text-white/50" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label="음량 조절"
              className="w-16 accent-[#1ED760] cursor-pointer h-1"
            />
          </div>

          {/* Queue & Sound Convenience Drawer Toggle */}
          <button
            type="button"
            onClick={onToggleQueue}
            aria-label={isQueueOpen ? '대기열 및 사운드 편의 닫기' : '대기열 및 사운드 편의 열기'}
            title="대기열 · 좋아요 · 타이머 · 앰비언트 (Q)"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
              isQueueOpen
                ? 'bg-[#1ED760] text-black border-[#1ED760] shadow-md shadow-[#1ED760]/25'
                : 'bg-white/8 hover:bg-white/15 text-white border-white/15'
            }`}
          >
            {hasActiveSleepOrAmbient ? (
              <Moon className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ListMusic className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="hidden sm:inline">대기열</span>
            {queueCount > 0 && (
              <span
                className={`text-[11px] font-extrabold tabular-nums ${
                  isQueueOpen ? 'text-black/80' : 'text-[#1ED760]'
                }`}
              >
                {queueCount}
              </span>
            )}
          </button>

          {/* Lyrics / Stage Toggle */}
          <button
            type="button"
            onClick={onToggleLyrics}
            aria-label={isLyricsOpen ? '가상 데모 가사 닫기' : '가상 데모 가사 보기'}
            title="가상 가사 보기 (L)"
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
              isLyricsOpen
                ? 'bg-[#1ED760] text-black border-[#1ED760] shadow-md shadow-[#1ED760]/25'
                : 'bg-white/8 hover:bg-white/15 text-white border-white/15'
            }`}
          >
            <MicVocal className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">가상 가사</span>
          </button>

          <button
            type="button"
            onClick={onOpenTrial}
            className="hidden 2xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/10 whitespace-nowrap cursor-pointer"
          >
            <span>전곡 감상</span>
            <span className="text-[#1ED760] font-black">1개월 0원</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="text-white/50 hover:text-white p-1.5 sm:p-2 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="플레이어 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
