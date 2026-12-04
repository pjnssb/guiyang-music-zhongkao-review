import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  ListOrdered,
  Volume2,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Headphones,
  Hand,
  Lightbulb,
  Image as ImageIcon,
  X,
  Trash2,
  Activity,
} from 'lucide-react';
import { BEAT_METAS, BEAT_META_MAP, BEAT_TRACKS, BeatTrack, BeatType } from '../data/beats';
import { assetUrl } from '../utils/assetUrl';
import { shuffleArray } from '../utils/quizEngine';
import {
  BeatProgressStats,
  loadBeatProgress,
  playMetronomePreview,
  playTapClick,
  saveBeatProgress,
} from '../utils/beatAudio';

type BeatSubTab = 'quiz' | 'guide';
type DeckFilter = 'all' | 'highFreq' | 'confusable' | 'wrong';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const BeatMode: React.FC = () => {
  const [subTab, setSubTab] = useState<BeatSubTab>('quiz');
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('all');
  const [isShuffled, setIsShuffled] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showPatternHint, setShowPatternHint] = useState(true);

  // Persistent stats
  const [stats, setStats] = useState<BeatProgressStats>(() => loadBeatProgress());

  // Quiz deck & state
  const [deck, setDeck] = useState<BeatTrack[]>(() => shuffleArray(BEAT_TRACKS));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedBeat, setSelectedBeat] = useState<BeatType | null>(null);
  const [revealedHint, setRevealedHint] = useState(false);
  const [sessionRight, setSessionRight] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [streak, setStreak] = useState(0);

  // Audio player state (quiz)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Tap-along beat counter state
  const [tapTimestamps, setTapTimestamps] = useState<number[]>([]);
  const [tapFlash, setTapFlash] = useState(false);

  // Metronome preview state
  const metronomeStopRef = useRef<(() => void) | null>(null);
  const [activeMetronome, setActiveMetronome] = useState<{
    beat: BeatType;
    tickIdx: number;
  } | null>(null);

  // Guide view audio state
  const guideAudioRef = useRef<HTMLAudioElement | null>(null);
  const [guidePlayingId, setGuidePlayingId] = useState<string | null>(null);
  const [guideIsPlaying, setGuideIsPlaying] = useState(false);

  // Score lightbox
  const [lightbox, setLightbox] = useState<{ title: string; image: string } | null>(null);

  const filteredPool = useMemo(() => {
    if (deckFilter === 'highFreq') {
      return BEAT_TRACKS.filter((t) => t.highFreq);
    }
    if (deckFilter === 'confusable') {
      return BEAT_TRACKS.filter((t) => t.beat === '3/4' || t.beat === '4/4');
    }
    if (deckFilter === 'wrong') {
      const wrongSet = new Set(stats.wrongTrackIds);
      return BEAT_TRACKS.filter((t) => wrongSet.has(t.id));
    }
    return BEAT_TRACKS;
  }, [deckFilter, stats.wrongTrackIds]);

  const rebuildDeck = (pool: BeatTrack[], shuffled: boolean) => {
    const next = shuffled ? shuffleArray(pool) : [...pool];
    setDeck(next);
    setCurrentIdx(0);
    setSelectedBeat(null);
    setRevealedHint(false);
    setTapTimestamps([]);
  };

  // Rebuild deck when filter or shuffle order changes
  const handleSelectFilter = (nextFilter: DeckFilter) => {
    setDeckFilter(nextFilter);
    const pool =
      nextFilter === 'highFreq'
        ? BEAT_TRACKS.filter((t) => t.highFreq)
        : nextFilter === 'confusable'
          ? BEAT_TRACKS.filter((t) => t.beat === '3/4' || t.beat === '4/4')
          : nextFilter === 'wrong'
            ? BEAT_TRACKS.filter((t) => stats.wrongTrackIds.includes(t.id))
            : BEAT_TRACKS;
    rebuildDeck(pool, isShuffled);
  };

  const handleToggleShuffle = () => {
    const nextShuffled = !isShuffled;
    setIsShuffled(nextShuffled);
    rebuildDeck(filteredPool, nextShuffled);
  };

  const currentTrack: BeatTrack | null = deck[currentIdx] || null;

  const stopMetronome = () => {
    if (metronomeStopRef.current) {
      metronomeStopRef.current();
      metronomeStopRef.current = null;
    }
    setActiveMetronome(null);
  };

  useEffect(() => {
    return () => {
      stopMetronome();
    };
  }, []);

  // Stop guide audio when switching sub-tabs
  useEffect(() => {
    if (subTab === 'quiz') {
      guideAudioRef.current?.pause();
      setGuideIsPlaying(false);
    } else {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
    stopMetronome();
  }, [subTab]);

  // Reset audio on track change
  useEffect(() => {
    const el = audioRef.current;
    setAudioTime(0);
    setAudioDuration(0);
    setIsPlaying(false);
    setTapTimestamps([]);
    stopMetronome();
    if (!el || !currentTrack || subTab !== 'quiz') return;
    el.pause();
    el.currentTime = 0;
    el.playbackRate = playbackRate;
    if (autoPlay) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [currentTrack?.id, currentIdx, subTab]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const replayTrack = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const handleChooseBeat = (choice: BeatType) => {
    if (!currentTrack || selectedBeat !== null) return;
    setSelectedBeat(choice);
    const isCorrect = choice === currentTrack.beat;

    setSessionTotal((n) => n + 1);
    if (isCorrect) {
      setSessionRight((n) => n + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }

    setStats((prev) => {
      const prevBeat = prev.attemptsByBeat[currentTrack.beat];
      const nextWrongIds = isCorrect
        ? prev.wrongTrackIds.filter((id) => id !== currentTrack.id)
        : prev.wrongTrackIds.includes(currentTrack.id)
          ? prev.wrongTrackIds
          : [...prev.wrongTrackIds, currentTrack.id];

      const next: BeatProgressStats = {
        attemptsByBeat: {
          ...prev.attemptsByBeat,
          [currentTrack.beat]: {
            correct: prevBeat.correct + (isCorrect ? 1 : 0),
            total: prevBeat.total + 1,
          },
        },
        wrongTrackIds: nextWrongIds,
      };
      saveBeatProgress(next);
      return next;
    });
  };

  const handleGoNext = () => {
    if (deck.length === 0) return;
    setSelectedBeat(null);
    setRevealedHint(false);
    if (currentIdx + 1 < deck.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      rebuildDeck(filteredPool, isShuffled);
    }
  };

  const handleGoPrev = () => {
    if (deck.length === 0 || currentIdx === 0) return;
    setSelectedBeat(null);
    setRevealedHint(false);
    setCurrentIdx((i) => i - 1);
  };

  const handleTapBeat = () => {
    const now = performance.now();
    setTapFlash(true);
    window.setTimeout(() => setTapFlash(false), 110);
    setTapTimestamps((prev) => {
      const recent = prev.length > 0 && now - prev[prev.length - 1] > 2600 ? [] : prev;
      const next = [...recent, now].slice(-16);
      playTapClick(next.length === 1);
      return next;
    });
  };

  const tapBpm = useMemo(() => {
    if (tapTimestamps.length < 2) return null;
    const gaps: number[] = [];
    for (let i = 1; i < tapTimestamps.length; i++) {
      gaps.push(tapTimestamps[i] - tapTimestamps[i - 1]);
    }
    const avgMs = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    if (avgMs <= 0) return null;
    return Math.round(60000 / avgMs);
  }, [tapTimestamps]);

  // Keyboard shortcuts in quiz mode: Space play/pause, 1-5 choose beat, T tap, Enter/ArrowRight next
  useEffect(() => {
    if (subTab !== 'quiz') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key >= '1' && e.key <= '3' && selectedBeat === null) {
        const meta = BEAT_METAS[Number(e.key) - 1];
        if (meta) handleChooseBeat(meta.id);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        handleTapBeat();
      } else if ((e.key === 'Enter' || e.key === 'ArrowRight') && selectedBeat !== null) {
        e.preventDefault();
        handleGoNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleTriggerMetronome = (beat: BeatType) => {
    if (activeMetronome?.beat === beat) {
      stopMetronome();
      return;
    }
    stopMetronome();
    // Pause song briefly if running so user hears pure beat clicks clearly
    if (audioRef.current && isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    if (guideAudioRef.current && guideIsPlaying) {
      guideAudioRef.current.pause();
      setGuideIsPlaying(false);
    }

    metronomeStopRef.current = playMetronomePreview(
      beat,
      (tickIdx) => setActiveMetronome({ beat, tickIdx }),
      () => {
        metronomeStopRef.current = null;
        setActiveMetronome(null);
      }
    );
  };

  const handlePlayGuideTrack = (track: BeatTrack) => {
    const el = guideAudioRef.current;
    if (!el) return;
    if (guidePlayingId === track.id) {
      if (guideIsPlaying) {
        el.pause();
        setGuideIsPlaying(false);
      } else {
        el.play()
          .then(() => setGuideIsPlaying(true))
          .catch(() => setGuideIsPlaying(false));
      }
      return;
    }
    setGuidePlayingId(track.id);
    el.src = assetUrl(track.audioUrl);
    el.currentTime = 0;
    el.play()
      .then(() => setGuideIsPlaying(true))
      .catch(() => setGuideIsPlaying(false));
  };

  const handleResetProgress = () => {
    const empty: BeatProgressStats = {
      attemptsByBeat: {
        '2/4': { correct: 0, total: 0 },
        '3/4': { correct: 0, total: 0 },
        '4/4': { correct: 0, total: 0 },
      },
      wrongTrackIds: [],
    };
    setStats(empty);
    saveBeatProgress(empty);
    setSessionRight(0);
    setSessionTotal(0);
    setStreak(0);
    if (deckFilter === 'wrong') {
      handleSelectFilter('all');
    }
  };

  const totalAttempts = (Object.values(stats.attemptsByBeat) as Array<{ correct: number; total: number }>).reduce(
    (s, x) => s + x.total,
    0
  );
  const totalCorrect = (Object.values(stats.attemptsByBeat) as Array<{ correct: number; total: number }>).reduce(
    (s, x) => s + x.correct,
    0
  );

  return (
    <div className="beat-container">
      <audio
        ref={guideAudioRef}
        onEnded={() => setGuideIsPlaying(false)}
      />

      {/* Top Hero Banner */}
      <div className="beat-hero">
        <div>
          <div className="beat-hero-kicker">
            <Activity size={14} /> 贵阳中考音乐 · 听节拍专项训练
          </div>
          <h2>先听音乐律动，再选出正确拍号</h2>
          <p>
            专练 2/4（四二拍）、3/4（四三拍）、4/4（四四拍）三大核心拍号，收录 {BEAT_TRACKS.length} 首精选曲目。盲听不剧透歌名，支持跟拍数数与节拍器强弱对比。
          </p>
        </div>

        <div className="beat-subtabs" role="tablist" aria-label="听节拍专题模式">
          <button
            type="button"
            className={`beat-subtab ${subTab === 'quiz' ? 'active' : ''}`}
            onClick={() => setSubTab('quiz')}
          >
            <Headphones size={16} />
            <span>盲听选拍实战</span>
          </button>
          <button
            type="button"
            className={`beat-subtab ${subTab === 'guide' ? 'active' : ''}`}
            onClick={() => setSubTab('guide')}
          >
            <BookOpen size={16} />
            <span>三类拍号图鉴 &amp; 曲库</span>
          </button>
        </div>
      </div>

      {/* Accuracy Overview Strip */}
      <div className="beat-meter-stats">
        {BEAT_METAS.map((meta) => {
          const item = stats.attemptsByBeat[meta.id];
          const pct = item.total > 0 ? Math.round((item.correct / item.total) * 100) : null;
          return (
            <div key={meta.id} className="beat-stat-pill">
              <span className="beat-stat-dot" style={{ backgroundColor: meta.accent }} />
              <span className="beat-stat-name">{meta.label}</span>
              <span className="beat-stat-val">
                {item.total > 0 ? `${item.correct}/${item.total} (${pct}%)` : '未练习'}
              </span>
            </div>
          );
        })}
        {totalAttempts > 0 && (
          <button
            type="button"
            className="ghost-btn beat-reset-btn"
            onClick={handleResetProgress}
            title="清空节拍统计与错题"
          >
            <Trash2 size={13} /> 重置 ({totalCorrect}/{totalAttempts})
          </button>
        )}
      </div>

      {subTab === 'quiz' ? (
        <div className="beat-quiz-wrap">
          {/* Deck Filter Bar */}
          <div className="beat-filter-bar">
            <div className="beat-filter-pills">
              <button
                type="button"
                className={`pill-btn ${deckFilter === 'all' ? 'active' : ''}`}
                onClick={() => handleSelectFilter('all')}
              >
                全部曲目 ({BEAT_TRACKS.length})
              </button>
              <button
                type="button"
                className={`pill-btn ${deckFilter === 'highFreq' ? 'active' : ''}`}
                onClick={() => handleSelectFilter('highFreq')}
              >
                <Sparkles size={13} /> 高频必考 ({BEAT_TRACKS.filter((t) => t.highFreq).length})
              </button>
              <button
                type="button"
                className={`pill-btn ${deckFilter === 'confusable' ? 'active' : ''}`}
                onClick={() => handleSelectFilter('confusable')}
              >
                易混对比 (3/4 · 4/4)
              </button>
              <button
                type="button"
                className={`pill-btn ${deckFilter === 'wrong' ? 'active' : ''}`}
                disabled={stats.wrongTrackIds.length === 0}
                onClick={() => handleSelectFilter('wrong')}
              >
                节拍错题本 ({stats.wrongTrackIds.length})
              </button>
            </div>

            <div className="beat-filter-toggles">
              <button
                type="button"
                className={`ghost-btn ${isShuffled ? 'active' : ''}`}
                onClick={handleToggleShuffle}
              >
                {isShuffled ? <Shuffle size={14} /> : <ListOrdered size={14} />}
                <span>{isShuffled ? '随机盲听' : '顺序循环'}</span>
              </button>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={autoPlay}
                  onChange={(e) => setAutoPlay(e.target.checked)}
                />
                切题自动播放
              </label>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={showPatternHint}
                  onChange={(e) => setShowPatternHint(e.target.checked)}
                />
                显示强弱规律
              </label>
            </div>
          </div>

          {!currentTrack ? (
            <div className="empty-state">
              <p>当前筛选下暂无曲目，请切换上方曲库范围。</p>
              <button type="button" className="primary-btn" onClick={() => handleSelectFilter('all')}>
                回到全部曲目
              </button>
            </div>
          ) : (
            <div className="beat-stage-card">
              <audio
                ref={audioRef}
                src={assetUrl(currentTrack.audioUrl)}
                onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                onEnded={() => setIsPlaying(false)}
              />

              {/* Stage Header */}
              <div className="beat-stage-header">
                <div className="beat-stage-progress">
                  <span className="q-category-badge">
                    第 {currentIdx + 1} / {deck.length} 首
                  </span>
                  {currentTrack.highFreq && <span className="q-tag">高频考点</span>}
                  {streak >= 2 && (
                    <span className="beat-streak-badge">🔥 连对 {streak} 首</span>
                  )}
                </div>
                <div className="beat-session-score">
                  本次战绩：<strong>{sessionRight}</strong> / {sessionTotal}
                  {sessionTotal > 0 && (
                    <span>（{Math.round((sessionRight / sessionTotal) * 100)}%）</span>
                  )}
                </div>
              </div>

              {/* Blind Player Box */}
              <div className="beat-player-box">
                <div className="beat-player-top">
                  <div className={`beat-disc ${isPlaying ? 'spinning' : ''}`}>
                    <Volume2 size={24} />
                  </div>
                  <div className="beat-track-identity">
                    <div className="beat-track-title">
                      {selectedBeat !== null ? (
                        <>
                          <span>{currentTrack.title}</span>
                          <span className="beat-genre-tag">{currentTrack.genreTag}</span>
                        </>
                      ) : (
                        <span>🎧 盲听猜节拍中 · 请专注聆听强弱律动</span>
                      )}
                    </div>
                    <div className="beat-track-sub">
                      {selectedBeat !== null
                        ? currentTrack.composerOrSource || '中考节拍精选曲目'
                        : '选出拍号后自动揭晓曲名与出处（快捷键 空格播放 · 1~3 选拍 · T 跟拍）'}
                    </div>
                  </div>

                  {selectedBeat === null && (
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => setRevealedHint((h) => !h)}
                    >
                      <Lightbulb size={14} />
                      <span>{revealedHint ? '收起提示' : '听感小提示'}</span>
                    </button>
                  )}
                </div>

                {revealedHint && selectedBeat === null && (
                  <div className="beat-hint-banner">
                    <Lightbulb size={15} />
                    <span>{currentTrack.hint}</span>
                  </div>
                )}

                <div className="beat-player-controls">
                  <button type="button" className="beat-play-main" onClick={togglePlay}>
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                    <span>{isPlaying ? '暂停音乐' : '播放音乐'}</span>
                  </button>

                  <button type="button" className="ghost-btn" onClick={replayTrack}>
                    <RotateCcw size={14} /> 重头听
                  </button>

                  <div className="beat-scrubber">
                    <span>{formatTime(audioTime)}</span>
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || 0}
                      step={0.1}
                      value={audioTime}
                      aria-label="音频进度"
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setAudioTime(v);
                        if (audioRef.current) audioRef.current.currentTime = v;
                      }}
                    />
                    <span>{formatTime(audioDuration)}</span>
                  </div>

                  <button
                    type="button"
                    className="rate-btn"
                    title="调整播放速度"
                    onClick={() =>
                      setPlaybackRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.8 : 1))
                    }
                  >
                    {playbackRate}x
                  </button>
                </div>

                {/* Tap-along Beat Counter Helper */}
                <div className="beat-tap-strip">
                  <button
                    type="button"
                    className={`beat-tap-btn ${tapFlash ? 'flashing' : ''}`}
                    onClick={handleTapBeat}
                  >
                    <Hand size={15} />
                    <span>跟着音乐点拍子 (T)</span>
                  </button>
                  <div className="beat-tap-readout">
                    {tapTimestamps.length === 0 ? (
                      <span className="muted-tip">
                        不确定几拍循环？边听边按拍点点击这里，数“1-2”还是“1-2-3”还是“1-2-3-4”
                      </span>
                    ) : (
                      <>
                        <span className="tap-count-badge">
                          已点 <strong>{tapTimestamps.length}</strong> 拍
                        </span>
                        {tapBpm !== null && (
                          <span className="tap-bpm-badge">约 {tapBpm} BPM</span>
                        )}
                        <button
                          type="button"
                          className="link-reset-btn"
                          onClick={() => setTapTimestamps([])}
                        >
                          归零
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* 5 Beat Choices */}
              <div className="beat-prompt-heading">请选择这首音乐的节拍（拍号）：</div>
              <div className="beat-choices-grid">
                {BEAT_METAS.map((meta, idx) => {
                  const answered = selectedBeat !== null;
                  const isCorrectOpt = currentTrack.beat === meta.id;
                  const isPicked = selectedBeat === meta.id;

                  let cls = 'beat-choice-card';
                  if (answered) {
                    if (isCorrectOpt) cls += ' correct';
                    else if (isPicked) cls += ' wrong';
                    else cls += ' dimmed';
                  }

                  return (
                    <button
                      key={meta.id}
                      type="button"
                      disabled={answered}
                      className={cls}
                      onClick={() => handleChooseBeat(meta.id)}
                    >
                      <div className="beat-choice-top">
                        <span className="beat-key-num">{idx + 1}</span>
                        <span
                          className="beat-choice-meter"
                          style={{ color: answered ? undefined : meta.accent }}
                        >
                          {meta.label}
                        </span>
                        <span className="beat-choice-zh">{meta.zhName}</span>
                      </div>

                      {showPatternHint && (
                        <div className="beat-dots-row" aria-label={meta.patternText}>
                          {meta.patternLevels.map((lv, dIdx) => (
                            <span
                              key={dIdx}
                              className={`beat-dot ${lv}`}
                              title={lv === 'strong' ? '强' : lv === 'sub' ? '次强' : '弱'}
                            />
                          ))}
                          <span className="beat-pattern-label">{meta.patternText}</span>
                        </div>
                      )}

                      <div className="beat-choice-feel">{meta.feel}</div>

                      {answered && isCorrectOpt && (
                        <CheckCircle2 size={18} className="beat-choice-status ok" />
                      )}
                      {answered && isPicked && !isCorrectOpt && (
                        <XCircle size={18} className="beat-choice-status bad" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Result & Explanation */}
              {selectedBeat !== null && (
                <div
                  className={`explanation-box ${selectedBeat === currentTrack.beat ? 'ok' : 'bad'}`}
                >
                  <div className="exp-header">
                    {selectedBeat === currentTrack.beat ? (
                      <>
                        <CheckCircle2 size={18} />
                        <strong>
                          判断正确！《{currentTrack.title.replace(/[《》]/g, '')}》正是{' '}
                          {currentTrack.beat} 拍（{BEAT_META_MAP[currentTrack.beat].zhName}）
                        </strong>
                      </>
                    ) : (
                      <>
                        <XCircle size={18} />
                        <strong>
                          选了 {selectedBeat} 拍，这首《{currentTrack.title.replace(/[《》]/g, '')}
                          》实际是 {currentTrack.beat} 拍（{BEAT_META_MAP[currentTrack.beat].zhName}）
                        </strong>
                      </>
                    )}
                  </div>
                  <p>{currentTrack.explanation}</p>

                  <div className="beat-exp-actions">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() => handleTriggerMetronome(currentTrack.beat)}
                    >
                      <Activity size={14} />
                      <span>
                        {activeMetronome?.beat === currentTrack.beat
                          ? '停止节拍器对比'
                          : `听 ${currentTrack.beat} 拍节拍器强弱示范`}
                      </span>
                    </button>

                    {currentTrack.scoreImage && (
                      <button
                        type="button"
                        className="ghost-btn"
                        onClick={() =>
                          setLightbox({
                            title: currentTrack.title,
                            image: currentTrack.scoreImage!,
                          })
                        }
                      >
                        <ImageIcon size={14} /> 查看简谱
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="quiz-footer">
                <button
                  type="button"
                  className="ghost-btn"
                  disabled={currentIdx === 0}
                  onClick={handleGoPrev}
                >
                  <ArrowLeft size={15} /> 上一首
                </button>

                <div className="beat-footer-right">
                  {selectedBeat === null && (
                    <button type="button" className="ghost-btn" onClick={handleGoNext}>
                      跳过这首
                    </button>
                  )}
                  <button type="button" className="primary-btn" onClick={handleGoNext}>
                    {currentIdx + 1 < deck.length ? '下一首挑战' : '再来一轮'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* 5 Beat Guide & Full Library */
        <div className="beat-guide-grid">
          {BEAT_METAS.map((meta) => {
            const tracks = BEAT_TRACKS.filter((t) => t.beat === meta.id);
            const isMetronomeActive = activeMetronome?.beat === meta.id;

            return (
              <section key={meta.id} className="beat-guide-card">
                <div className="beat-guide-head">
                  <div>
                    <div className="beat-guide-title-row">
                      <span
                        className="beat-guide-badge"
                        style={{ backgroundColor: meta.accent }}
                      >
                        {meta.label}
                      </span>
                      <h3>{meta.zhName}</h3>
                      <span className="beat-guide-count">{tracks.length} 首曲目</span>
                    </div>
                    <p className="beat-guide-unit">{meta.unitNote}</p>
                  </div>

                  <button
                    type="button"
                    className={`ghost-btn ${isMetronomeActive ? 'active' : ''}`}
                    onClick={() => handleTriggerMetronome(meta.id)}
                  >
                    <Activity size={14} />
                    <span>{isMetronomeActive ? '停止节拍器' : '听节拍器示范'}</span>
                  </button>
                </div>

                <div className="beat-guide-pattern">
                  <div className="beat-dots-row large">
                    {meta.patternLevels.map((lv, idx) => {
                      const isTicked = isMetronomeActive && activeMetronome?.tickIdx === idx;
                      return (
                        <div key={idx} className="beat-dot-labeled">
                          <span className={`beat-dot ${lv} ${isTicked ? 'tick-pulse' : ''}`} />
                          <span>{lv === 'strong' ? '强' : lv === 'sub' ? '次强' : '弱'}</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="beat-guide-tip">{meta.examTip}</p>
                </div>

                <div className="beat-guide-tracks">
                  {tracks.map((tr) => {
                    const active = guidePlayingId === tr.id && guideIsPlaying;
                    return (
                      <div key={tr.id} className={`beat-guide-track ${active ? 'playing' : ''}`}>
                        <button
                          type="button"
                          className="play-circle-btn"
                          onClick={() => handlePlayGuideTrack(tr)}
                          aria-label={`播放 ${tr.title}`}
                        >
                          {active ? <Pause size={15} /> : <Play size={15} />}
                        </button>
                        <div className="beat-guide-track-info">
                          <div className="beat-guide-track-title">
                            {tr.title}
                            {tr.highFreq && <span className="q-tag">高频</span>}
                          </div>
                          <div className="beat-guide-track-sub">
                            {tr.genreTag}
                            {tr.composerOrSource ? ` · ${tr.composerOrSource}` : ''}
                          </div>
                        </div>
                        {tr.scoreImage && (
                          <button
                            type="button"
                            className="ghost-btn"
                            onClick={() => setLightbox({ title: tr.title, image: tr.scoreImage! })}
                          >
                            <ImageIcon size={14} /> 乐谱
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h4>{lightbox.title} · 乐谱查看</h4>
              <button type="button" className="icon-btn" onClick={() => setLightbox(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-img-wrap">
              <img src={assetUrl(lightbox.image)} alt={lightbox.title} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
