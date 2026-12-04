import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Repeat1,
  Shuffle,
  Eye,
  EyeOff,
  Volume2,
  Image as ImageIcon,
} from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

export interface PlayableItem {
  id: string;
  title: string;
  subtitle: string;
  audioUrl: string;
  image?: string;
  scoreImage?: string;
  examTip?: string;
}

export type LoopMode = 'list' | 'one' | 'shuffle';

interface AudioBarProps {
  queue: PlayableItem[];
  currentIndex: number;
  isPlaying: boolean;
  blindMode: boolean;
  revealedIds: Set<string>;
  loopMode: LoopMode;
  onPlayPause: () => void;
  onSelectIndex: (idx: number) => void;
  onChangeLoopMode: () => void;
  onRevealCurrent: (id: string) => void;
  onOpenScore: (title: string, img: string) => void;
  onEndedNext: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const AudioBar: React.FC<AudioBarProps> = ({
  queue,
  currentIndex,
  isPlaying,
  blindMode,
  revealedIds,
  loopMode,
  onPlayPause,
  onSelectIndex,
  onChangeLoopMode,
  onRevealCurrent,
  onOpenScore,
  onEndedNext,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState<number>(1);

  const current = currentIndex >= 0 && currentIndex < queue.length ? queue[currentIndex] : null;

  useEffect(() => {
    const el = audioRef.current;
    if (!el || !current) return;
    el.playbackRate = rate;
    if (isPlaying) {
      el.play().catch(() => {
        // Browser autoplay guard; user can click play
      });
    } else {
      el.pause();
    }
  }, [current?.audioUrl, isPlaying, rate]);

  if (!current) return null;

  const isRevealed = !blindMode || revealedIds.has(current.id);
  const previewImg = current.scoreImage || current.image;

  const handlePrev = () => {
    if (queue.length === 0) return;
    const nextIdx = (currentIndex - 1 + queue.length) % queue.length;
    onSelectIndex(nextIdx);
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    if (loopMode === 'shuffle' && queue.length > 1) {
      let r = Math.floor(Math.random() * queue.length);
      if (r === currentIndex) r = (r + 1) % queue.length;
      onSelectIndex(r);
      return;
    }
    onSelectIndex((currentIndex + 1) % queue.length);
  };

  const handleEnded = () => {
    if (loopMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }
    onEndedNext();
  };

  return (
    <div className="audio-bar">
      <audio
        ref={audioRef}
        src={assetUrl(current.audioUrl)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={handleEnded}
      />

      <div className="audio-bar-inner">
        <div className="audio-meta">
          <div className="audio-disc">
            <Volume2 size={20} />
          </div>
          <div className="audio-titles">
            <div className="audio-title-row">
              <span className="audio-title">
                {isRevealed ? current.title : '🎧 盲听猜测中（听音辨曲/辨器）'}
              </span>
              {blindMode && !isRevealed && (
                <button
                  type="button"
                  className="chip-btn"
                  onClick={() => onRevealCurrent(current.id)}
                >
                  <Eye size={13} /> 揭晓答案
                </button>
              )}
              {blindMode && isRevealed && (
                <span className="chip-tag">
                  <EyeOff size={12} /> 已揭晓
                </span>
              )}
            </div>
            <div className="audio-subtitle">
              {isRevealed ? current.subtitle : '盲听模式已开启 · 先用耳朵判断再揭晓'}
            </div>
          </div>
        </div>

        <div className="audio-controls-center">
          <div className="audio-buttons">
            <button
              type="button"
              className="icon-btn"
              onClick={handlePrev}
              title="上一首"
              aria-label="上一首"
            >
              <SkipBack size={18} />
            </button>
            <button
              type="button"
              className="play-main-btn"
              onClick={onPlayPause}
              title={isPlaying ? '暂停' : '播放'}
              aria-label={isPlaying ? '暂停' : '播放'}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={handleNext}
              title="下一首"
              aria-label="下一首"
            >
              <SkipForward size={18} />
            </button>
          </div>
          <div className="audio-seek-row">
            <span className="time-label">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => {
                const v = Number(e.target.value);
                setCurrentTime(v);
                if (audioRef.current) audioRef.current.currentTime = v;
              }}
              className="seek-slider"
              aria-label="音频进度条"
            />
            <span className="time-label">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="audio-actions-right">
          {previewImg && isRevealed && (
            <button
              type="button"
              className="chip-btn"
              onClick={() => onOpenScore(current.title, previewImg)}
            >
              <ImageIcon size={14} /> {current.scoreImage ? '看乐谱' : '看图片'}
            </button>
          )}
          <button
            type="button"
            className="chip-btn"
            onClick={onChangeLoopMode}
            title="切换循环模式"
          >
            {loopMode === 'list' && <><Repeat size={14} /> 顺序连播</>}
            {loopMode === 'one' && <><Repeat1 size={14} /> 单曲循环</>}
            {loopMode === 'shuffle' && <><Shuffle size={14} /> 随机盲听</>}
          </button>
          <button
            type="button"
            className="chip-btn"
            onClick={() => setRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.75 : 1))}
            title="切换倍速"
          >
            {rate}x
          </button>
        </div>
      </div>
    </div>
  );
};
