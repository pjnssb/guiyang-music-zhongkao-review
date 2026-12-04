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
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Scale,
  BookOpen,
  Headphones,
  Trash2,
  GitCompare,
} from 'lucide-react';
import {
  BroadFamily,
  CONFUSABLE_PAIRS,
  ENSEMBLE_GROUP_SAMPLES,
  SW_BY_ID,
  SW_INSTRUMENTS,
  SW_SUBFAMILY_META,
  SubFamily,
  SwInstrument,
} from '../data/stringsVsWinds';
import { shuffleArray } from '../utils/quizEngine';
import { assetUrl } from '../utils/assetUrl';

type SwSubTab = 'quiz' | 'compare' | 'atlas';
type SwQuizMode = 'broad' | 'sub';
type SwFilter = 'all' | 'hard' | 'wrong';

interface SwProgressStats {
  stringCorrect: number;
  stringTotal: number;
  windCorrect: number;
  windTotal: number;
  wrongIds: string[];
}

const SW_STORAGE_KEY = 'gy_music_sw_progress_v1';

const emptyStats = (): SwProgressStats => ({
  stringCorrect: 0,
  stringTotal: 0,
  windCorrect: 0,
  windTotal: 0,
  wrongIds: [],
});

function loadSwProgress(): SwProgressStats {
  try {
    const raw = localStorage.getItem(SW_STORAGE_KEY);
    if (!raw) return emptyStats();
    const parsed = JSON.parse(raw) as Partial<SwProgressStats>;
    return {
      stringCorrect: typeof parsed.stringCorrect === 'number' ? parsed.stringCorrect : 0,
      stringTotal: typeof parsed.stringTotal === 'number' ? parsed.stringTotal : 0,
      windCorrect: typeof parsed.windCorrect === 'number' ? parsed.windCorrect : 0,
      windTotal: typeof parsed.windTotal === 'number' ? parsed.windTotal : 0,
      wrongIds: Array.isArray(parsed.wrongIds)
        ? parsed.wrongIds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return emptyStats();
  }
}

function saveSwProgress(stats: SwProgressStats): void {
  try {
    localStorage.setItem(SW_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const StringsVsWindsMode: React.FC = () => {
  const [subTab, setSubTab] = useState<SwSubTab>('quiz');
  const [quizMode, setQuizMode] = useState<SwQuizMode>('broad');
  const [filter, setFilter] = useState<SwFilter>('all');
  const [isShuffled, setIsShuffled] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const [usePieceAudio, setUsePieceAudio] = useState(false);

  const [stats, setStats] = useState<SwProgressStats>(() => loadSwProgress());
  const [deck, setDeck] = useState<SwInstrument[]>(() => shuffleArray(SW_INSTRUMENTS));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedBroad, setSelectedBroad] = useState<BroadFamily | null>(null);
  const [selectedSub, setSelectedSub] = useState<SubFamily | null>(null);
  const [sessionRight, setSessionRight] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [streak, setStreak] = useState(0);

  // Quiz audio player
  const quizAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  // Shared preview audio player (for feedback compare buttons, A/B compare, and Atlas)
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [previewPlaying, setPreviewPlaying] = useState(false);

  const filteredPool = useMemo(() => {
    if (filter === 'hard') return SW_INSTRUMENTS.filter((i) => i.hardConfusable);
    if (filter === 'wrong') {
      const s = new Set(stats.wrongIds);
      return SW_INSTRUMENTS.filter((i) => s.has(i.id));
    }
    return SW_INSTRUMENTS;
  }, [filter, stats.wrongIds]);

  const rebuildDeck = (pool: SwInstrument[], shuffled: boolean) => {
    setDeck(shuffled ? shuffleArray(pool) : [...pool]);
    setCurrentIdx(0);
    setSelectedBroad(null);
    setSelectedSub(null);
  };

  const handleSelectFilter = (next: SwFilter) => {
    setFilter(next);
    const pool =
      next === 'hard'
        ? SW_INSTRUMENTS.filter((i) => i.hardConfusable)
        : next === 'wrong'
          ? SW_INSTRUMENTS.filter((i) => stats.wrongIds.includes(i.id))
          : SW_INSTRUMENTS;
    rebuildDeck(pool, isShuffled);
  };

  const handleSwitchQuizMode = (nextMode: SwQuizMode) => {
    setQuizMode(nextMode);
    setSelectedBroad(null);
    setSelectedSub(null);
  };

  const currentInst: SwInstrument | null = deck[currentIdx] || null;
  const currentAudioUrl = currentInst
    ? usePieceAudio && currentInst.pieceAudioUrl
      ? currentInst.pieceAudioUrl
      : currentInst.audioUrl
    : '';

  const isAnswered = quizMode === 'broad' ? selectedBroad !== null : selectedSub !== null;
  const isCorrect =
    quizMode === 'broad'
      ? selectedBroad === currentInst?.broad
      : selectedSub === currentInst?.subFamily;

  const stopPreviewAudio = () => {
    previewAudioRef.current?.pause();
    setPreviewPlaying(false);
  };

  useEffect(() => {
    if (subTab !== 'quiz') {
      quizAudioRef.current?.pause();
      setIsPlaying(false);
    }
    stopPreviewAudio();
  }, [subTab]);

  useEffect(() => {
    const el = quizAudioRef.current;
    setAudioTime(0);
    setAudioDuration(0);
    setIsPlaying(false);
    stopPreviewAudio();
    if (!el || !currentInst || subTab !== 'quiz') return;
    el.pause();
    el.currentTime = 0;
    if (autoPlay) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [currentInst?.id, currentIdx, currentAudioUrl, subTab]);

  const toggleQuizPlay = () => {
    const el = quizAudioRef.current;
    if (!el) return;
    stopPreviewAudio();
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const replayQuiz = () => {
    const el = quizAudioRef.current;
    if (!el) return;
    stopPreviewAudio();
    el.currentTime = 0;
    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const playPreviewClip = (key: string, url: string) => {
    const el = previewAudioRef.current;
    if (!el) return;
    // Pause main quiz audio so sounds never overlap
    if (quizAudioRef.current && isPlaying) {
      quizAudioRef.current.pause();
      setIsPlaying(false);
    }
    if (previewKey === key) {
      if (previewPlaying) {
        el.pause();
        setPreviewPlaying(false);
      } else {
        el.play()
          .then(() => setPreviewPlaying(true))
          .catch(() => setPreviewPlaying(false));
      }
      return;
    }
    setPreviewKey(key);
    el.src = assetUrl(url);
    el.currentTime = 0;
    el.play()
      .then(() => setPreviewPlaying(true))
      .catch(() => setPreviewPlaying(false));
  };

  const recordOutcome = (inst: SwInstrument, ok: boolean) => {
    setSessionTotal((n) => n + 1);
    if (ok) {
      setSessionRight((n) => n + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }

    setStats((prev) => {
      const nextWrong = ok
        ? prev.wrongIds.filter((id) => id !== inst.id)
        : prev.wrongIds.includes(inst.id)
          ? prev.wrongIds
          : [...prev.wrongIds, inst.id];

      const next: SwProgressStats = {
        stringCorrect: prev.stringCorrect + (inst.broad === 'string' && ok ? 1 : 0),
        stringTotal: prev.stringTotal + (inst.broad === 'string' ? 1 : 0),
        windCorrect: prev.windCorrect + (inst.broad === 'wind' && ok ? 1 : 0),
        windTotal: prev.windTotal + (inst.broad === 'wind' ? 1 : 0),
        wrongIds: nextWrong,
      };
      saveSwProgress(next);
      return next;
    });
  };

  const handlePickBroad = (choice: BroadFamily) => {
    if (!currentInst || isAnswered) return;
    setSelectedBroad(choice);
    recordOutcome(currentInst, choice === currentInst.broad);
  };

  const handlePickSub = (choice: SubFamily) => {
    if (!currentInst || isAnswered) return;
    setSelectedSub(choice);
    recordOutcome(currentInst, choice === currentInst.subFamily);
  };

  const handleNext = () => {
    if (deck.length === 0) return;
    setSelectedBroad(null);
    setSelectedSub(null);
    if (currentIdx + 1 < deck.length) {
      setCurrentIdx((i) => i + 1);
    } else {
      rebuildDeck(filteredPool, isShuffled);
    }
  };

  const handlePrev = () => {
    if (currentIdx === 0) return;
    setSelectedBroad(null);
    setSelectedSub(null);
    setCurrentIdx((i) => i - 1);
  };

  const handleResetStats = () => {
    const empty = emptyStats();
    setStats(empty);
    saveSwProgress(empty);
    setSessionRight(0);
    setSessionTotal(0);
    setStreak(0);
    if (filter === 'wrong') handleSelectFilter('all');
  };

  // Keyboard shortcuts
  useEffect(() => {
    if (subTab !== 'quiz') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space') {
        e.preventDefault();
        toggleQuizPlay();
      } else if (!isAnswered && quizMode === 'broad') {
        if (e.key === '1') handlePickBroad('string');
        else if (e.key === '2') handlePickBroad('wind');
      } else if (!isAnswered && quizMode === 'sub' && e.key >= '1' && e.key <= '6') {
        const m = SW_SUBFAMILY_META[Number(e.key) - 1];
        if (m) handlePickSub(m.id);
      } else if (isAnswered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const stringPct =
    stats.stringTotal > 0 ? Math.round((stats.stringCorrect / stats.stringTotal) * 100) : null;
  const windPct =
    stats.windTotal > 0 ? Math.round((stats.windCorrect / stats.windTotal) * 100) : null;

  const stringItems = SW_INSTRUMENTS.filter((i) => i.broad === 'string');
  const windItems = SW_INSTRUMENTS.filter((i) => i.broad === 'wind');

  return (
    <div className="sw-container">
      <audio ref={previewAudioRef} onEnded={() => setPreviewPlaying(false)} />

      {/* Top Hero */}
      <div className="sw-hero">
        <div>
          <div className="beat-hero-kicker">
            <Scale size={14} /> 易混乐器攻坚 · 弦乐器 vs 管类乐器
          </div>
          <h2>听清“擦弦 / 弹拨”与“气息 / 管鸣”的本质区别</h2>
          <p>
            集中对比考纲全部 12 种弦乐器与 13 种管类乐器。先练「二选一盲听秒判」，再用「易混双雄 AB 对比台」反复听二胡 vs 箫、小提琴 vs 长笛、大提琴 vs 英国管。
          </p>
        </div>

        <div className="beat-subtabs" role="tablist" aria-label="弦管辨音模式">
          <button
            type="button"
            className={`beat-subtab ${subTab === 'quiz' ? 'active' : ''}`}
            onClick={() => setSubTab('quiz')}
          >
            <Headphones size={16} />
            <span>盲听辨音实战</span>
          </button>
          <button
            type="button"
            className={`beat-subtab ${subTab === 'compare' ? 'active' : ''}`}
            onClick={() => setSubTab('compare')}
          >
            <GitCompare size={16} />
            <span>易混双雄 AB 对比</span>
          </button>
          <button
            type="button"
            className={`beat-subtab ${subTab === 'atlas' ? 'active' : ''}`}
            onClick={() => setSubTab('atlas')}
          >
            <BookOpen size={16} />
            <span>弦管家族图鉴</span>
          </button>
        </div>
      </div>

      {/* Accuracy Strip */}
      <div className="beat-meter-stats">
        <div className="beat-stat-pill">
          <span className="beat-stat-dot" style={{ backgroundColor: '#c83e3b' }} />
          <span className="beat-stat-name">弦乐器正确率</span>
          <span className="beat-stat-val">
            {stats.stringTotal > 0 ? `${stats.stringCorrect}/${stats.stringTotal} (${stringPct}%)` : '未练习'}
          </span>
        </div>
        <div className="beat-stat-pill">
          <span className="beat-stat-dot" style={{ backgroundColor: '#2563eb' }} />
          <span className="beat-stat-name">管类乐器正确率</span>
          <span className="beat-stat-val">
            {stats.windTotal > 0 ? `${stats.windCorrect}/${stats.windTotal} (${windPct}%)` : '未练习'}
          </span>
        </div>
        <div className="beat-stat-pill">
          <span className="beat-stat-dot" style={{ backgroundColor: '#d98a2b' }} />
          <span className="beat-stat-name">易混错题</span>
          <span className="beat-stat-val">{stats.wrongIds.length} 种</span>
        </div>
        {(stats.stringTotal > 0 || stats.windTotal > 0) && (
          <button type="button" className="ghost-btn beat-reset-btn" onClick={handleResetStats}>
            <Trash2 size={13} /> 清空统计
          </button>
        )}
      </div>

      {subTab === 'quiz' ? (
        <div className="beat-quiz-wrap">
          {/* Controls Bar */}
          <div className="beat-filter-bar">
            <div className="beat-filter-pills">
              <button
                type="button"
                className={`pill-btn ${quizMode === 'broad' ? 'active' : ''}`}
                onClick={() => handleSwitchQuizMode('broad')}
              >
                初级：二选一（弦 vs 管）
              </button>
              <button
                type="button"
                className={`pill-btn ${quizMode === 'sub' ? 'active' : ''}`}
                onClick={() => handleSwitchQuizMode('sub')}
              >
                进阶：六类细分辨析
              </button>
            </div>

            <div className="beat-filter-pills">
              <button
                type="button"
                className={`pill-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => handleSelectFilter('all')}
              >
                全部弦管 ({SW_INSTRUMENTS.length})
              </button>
              <button
                type="button"
                className={`pill-btn ${filter === 'hard' ? 'active' : ''}`}
                onClick={() => handleSelectFilter('hard')}
              >
                <Sparkles size={13} /> 最易混长音 ({SW_INSTRUMENTS.filter((i) => i.hardConfusable).length})
              </button>
              <button
                type="button"
                className={`pill-btn ${filter === 'wrong' ? 'active' : ''}`}
                disabled={stats.wrongIds.length === 0}
                onClick={() => handleSelectFilter('wrong')}
              >
                错题本 ({stats.wrongIds.length})
              </button>
            </div>

            <div className="beat-filter-toggles">
              <button
                type="button"
                className={`ghost-btn ${isShuffled ? 'active' : ''}`}
                onClick={() => {
                  const next = !isShuffled;
                  setIsShuffled(next);
                  rebuildDeck(filteredPool, next);
                }}
              >
                {isShuffled ? <Shuffle size={14} /> : <ListOrdered size={14} />}
                <span>{isShuffled ? '随机出题' : '顺序'}</span>
              </button>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={usePieceAudio}
                  onChange={(e) => setUsePieceAudio(e.target.checked)}
                />
                优先放代表曲目
              </label>
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={autoPlay}
                  onChange={(e) => setAutoPlay(e.target.checked)}
                />
                切题自动播放
              </label>
            </div>
          </div>

          {!currentInst ? (
            <div className="empty-state">
              <p>当前筛选下暂无乐器，请切换上方范围。</p>
              <button type="button" className="primary-btn" onClick={() => handleSelectFilter('all')}>
                回到全部弦管
              </button>
            </div>
          ) : (
            <div className="beat-stage-card">
              <audio
                ref={quizAudioRef}
                src={assetUrl(currentAudioUrl)}
                onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                onEnded={() => setIsPlaying(false)}
              />

              <div className="beat-stage-header">
                <div className="beat-stage-progress">
                  <span className="q-category-badge">
                    第 {currentIdx + 1} / {deck.length} 题
                  </span>
                  {currentInst.hardConfusable && <span className="q-tag">长音易混重点</span>}
                  {streak >= 2 && <span className="beat-streak-badge">🔥 连对 {streak} 题</span>}
                </div>
                <div className="beat-session-score">
                  本次战绩：<strong>{sessionRight}</strong> / {sessionTotal}
                  {sessionTotal > 0 && (
                    <span>（{Math.round((sessionRight / sessionTotal) * 100)}%）</span>
                  )}
                </div>
              </div>

              {/* Player */}
              <div className="beat-player-box">
                <div className="beat-player-top">
                  {isAnswered ? (
                    <img
                      src={assetUrl(currentInst.image)}
                      alt={currentInst.name}
                      className="sw-reveal-thumb"
                    />
                  ) : (
                    <div className={`beat-disc ${isPlaying ? 'spinning' : ''}`}>
                      <Volume2 size={24} />
                    </div>
                  )}

                  <div className="beat-track-identity">
                    <div className="beat-track-title">
                      {isAnswered ? (
                        <>
                          <span>{currentInst.name}</span>
                          <span className="beat-genre-tag">
                            {currentInst.broad === 'string' ? '弦乐器' : '管类乐器'} ·{' '}
                            {currentInst.subFamily}
                          </span>
                          {usePieceAudio && currentInst.pieceName && (
                            <span className="q-tag">{currentInst.pieceName}</span>
                          )}
                        </>
                      ) : (
                        <span>
                          🎧 盲听分辨中 · 这是「弦乐器」还是「管类乐器」？
                        </span>
                      )}
                    </div>
                    <div className="beat-track-sub">
                      {isAnswered
                        ? `发声原理：${currentInst.mechanism}`
                        : `听感抓手：专注听音头和长音尾韵——是有擦弦/拨弦颗粒感，还是气息吹动/金属管鸣？（空格播放 · 数字键选）`}
                    </div>
                  </div>
                </div>

                <div className="beat-player-controls">
                  <button type="button" className="beat-play-main" onClick={toggleQuizPlay}>
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                    <span>{isPlaying ? '暂停音频' : '播放音频'}</span>
                  </button>
                  <button type="button" className="ghost-btn" onClick={replayQuiz}>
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
                        if (quizAudioRef.current) quizAudioRef.current.currentTime = v;
                      }}
                    />
                    <span>{formatTime(audioDuration)}</span>
                  </div>
                </div>
              </div>

              {/* Choices */}
              {quizMode === 'broad' ? (
                <div className="sw-broad-grid">
                  {[
                    {
                      id: 'string' as BroadFamily,
                      num: '1',
                      title: '弦乐器（拉弦 / 弹拨）',
                      desc: '弓毛擦弦连绵揉音（如二胡、小提琴、大提琴），或手指/琴竹拨击琴弦（如琵琶、古筝）',
                      cues: '关键词：松香擦弦感、揉弦叹息、拨弦颗粒衰减',
                      accent: '#c83e3b',
                    },
                    {
                      id: 'wind' as BroadFamily,
                      num: '2',
                      title: '管类乐器（吹管 / 木管 / 铜管）',
                      desc: '气息吹动空气柱或哨片振动发声（如竹笛、箫、长笛、单/双簧管、英国管、圆号、小号）',
                      cues: '关键词：吐音气口、笛膜沙响、双簧鼻音、金属号角',
                      accent: '#2563eb',
                    },
                  ].map((opt) => {
                    const isCorrectOpt = currentInst.broad === opt.id;
                    const isPicked = selectedBroad === opt.id;
                    let cls = 'sw-broad-card';
                    if (isAnswered) {
                      if (isCorrectOpt) cls += ' correct';
                      else if (isPicked) cls += ' wrong';
                      else cls += ' dimmed';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        className={cls}
                        onClick={() => handlePickBroad(opt.id)}
                      >
                        <div className="sw-broad-top">
                          <span className="beat-key-num">{opt.num}</span>
                          <span
                            className="sw-broad-title"
                            style={{ color: isAnswered ? undefined : opt.accent }}
                          >
                            {opt.title}
                          </span>
                        </div>
                        <div className="sw-broad-desc">{opt.desc}</div>
                        <div className="sw-broad-cues">{opt.cues}</div>
                        {isAnswered && isCorrectOpt && (
                          <CheckCircle2 size={20} className="beat-choice-status ok" />
                        )}
                        {isAnswered && isPicked && !isCorrectOpt && (
                          <XCircle size={20} className="beat-choice-status bad" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="sw-sub-grid">
                  {SW_SUBFAMILY_META.map((meta, idx) => {
                    const isCorrectOpt = currentInst.subFamily === meta.id;
                    const isPicked = selectedSub === meta.id;
                    let cls = 'beat-choice-card';
                    if (isAnswered) {
                      if (isCorrectOpt) cls += ' correct';
                      else if (isPicked) cls += ' wrong';
                      else cls += ' dimmed';
                    }
                    return (
                      <button
                        key={meta.id}
                        type="button"
                        disabled={isAnswered}
                        className={cls}
                        onClick={() => handlePickSub(meta.id)}
                      >
                        <div className="beat-choice-top">
                          <span className="beat-key-num">{idx + 1}</span>
                          <span
                            className="beat-choice-meter"
                            style={{ fontSize: 17, color: isAnswered ? undefined : meta.accent }}
                          >
                            {meta.label}
                          </span>
                          <span className="beat-choice-zh">
                            {meta.broad === 'string' ? '弦乐' : '管乐'}
                          </span>
                        </div>
                        <div className="beat-choice-feel">{meta.shortHint}</div>
                        {isAnswered && isCorrectOpt && (
                          <CheckCircle2 size={18} className="beat-choice-status ok" />
                        )}
                        {isAnswered && isPicked && !isCorrectOpt && (
                          <XCircle size={18} className="beat-choice-status bad" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Feedback & Instant Confusable Comparison */}
              {isAnswered && (
                <div className={`explanation-box ${isCorrect ? 'ok' : 'bad'}`}>
                  <div className="exp-header">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 size={18} />
                        <strong>
                          判断正确！这是「{currentInst.name}」（{currentInst.subFamily} ·{' '}
                          {currentInst.broad === 'string' ? '弦乐器' : '管类乐器'}）
                        </strong>
                      </>
                    ) : (
                      <>
                        <XCircle size={18} />
                        <strong>
                          判断有误！正确答案是「{currentInst.name}」（{currentInst.subFamily} ·{' '}
                          {currentInst.broad === 'string' ? '弦乐器' : '管类乐器'}）
                        </strong>
                      </>
                    )}
                  </div>
                  <p>🎧 听辨抓手：{currentInst.earCue}</p>

                  {currentInst.confusableWith.length > 0 && (
                    <div className="sw-compare-inline">
                      <span>马上对比容易混淆的乐器：</span>
                      {currentInst.confusableWith.map((cid) => {
                        const partner = SW_BY_ID[cid];
                        if (!partner) return null;
                        const pKey = `fb-${partner.id}`;
                        const active = previewKey === pKey && previewPlaying;
                        return (
                          <button
                            key={cid}
                            type="button"
                            className={`ghost-btn ${active ? 'active' : ''}`}
                            onClick={() => playPreviewClip(pKey, partner.audioUrl)}
                          >
                            {active ? <Pause size={13} /> : <Play size={13} />}
                            <span>
                              {partner.name}（{partner.broad === 'string' ? '弦' : '管'}）
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="quiz-footer">
                <button
                  type="button"
                  className="ghost-btn"
                  disabled={currentIdx === 0}
                  onClick={handlePrev}
                >
                  <ArrowLeft size={15} /> 上一题
                </button>
                <div className="beat-footer-right">
                  {!isAnswered && (
                    <button type="button" className="ghost-btn" onClick={handleNext}>
                      跳过
                    </button>
                  )}
                  <button type="button" className="primary-btn" onClick={handleNext}>
                    {currentIdx + 1 < deck.length ? '下一题挑战' : '再来一轮'}
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : subTab === 'compare' ? (
        <div className="sw-compare-wrap">
          <div className="sw-pairs-grid">
            {CONFUSABLE_PAIRS.map((pair) => {
              const left = SW_BY_ID[pair.leftId];
              const right = SW_BY_ID[pair.rightId];
              if (!left || !right) return null;

              const renderSide = (inst: SwInstrument, sideTag: string, accent: string) => {
                const kSolo = `${pair.id}-${inst.id}-solo`;
                const kPiece = `${pair.id}-${inst.id}-piece`;
                const soloActive = previewKey === kSolo && previewPlaying;
                const pieceActive = previewKey === kPiece && previewPlaying;
                return (
                  <div className="sw-pair-side">
                    <div className="sw-pair-img-wrap">
                      <img src={assetUrl(inst.image)} alt={inst.name} />
                      <span className="sw-side-badge" style={{ backgroundColor: accent }}>
                        {sideTag}
                      </span>
                    </div>
                    <div className="sw-pair-info">
                      <h4>{inst.name}</h4>
                      <span className="sw-pair-sub">{inst.subFamily}</span>
                      <p className="sw-pair-mech">{inst.mechanism}</p>
                      <div className="sw-pair-btns">
                        <button
                          type="button"
                          className={`pill-btn ${soloActive ? 'active' : ''}`}
                          onClick={() => playPreviewClip(kSolo, inst.audioUrl)}
                        >
                          {soloActive ? <Pause size={13} /> : <Play size={13} />}
                          <span>听独奏音色</span>
                        </button>
                        {inst.pieceAudioUrl && (
                          <button
                            type="button"
                            className={`pill-btn ${pieceActive ? 'active' : ''}`}
                            onClick={() => playPreviewClip(kPiece, inst.pieceAudioUrl!)}
                          >
                            {pieceActive ? <Pause size={13} /> : <Play size={13} />}
                            <span>{inst.pieceName || '代表片段'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              };

              return (
                <section key={pair.id} className="sw-pair-card">
                  <div className="sw-pair-header">
                    <h3>{pair.title}</h3>
                    <p>{pair.subtitle}</p>
                  </div>
                  <div className="sw-pair-vs-row">
                    {renderSide(left, '弦乐器', '#c83e3b')}
                    <div className="sw-vs-circle">VS</div>
                    {renderSide(right, '管类乐器', '#2563eb')}
                  </div>
                  <div className="sw-how-to-tell">
                    <strong>👂 辨音秘诀：</strong>
                    {pair.howToTell}
                  </div>
                </section>
              );
            })}
          </div>

          {/* 管弦乐三大组对比 */}
          <div className="sw-group-section">
            <h3>管弦乐团三大组听辨（合奏对比）</h3>
            <div className="sw-group-grid">
              {ENSEMBLE_GROUP_SAMPLES.map((g) => {
                const k = `grp-${g.id}`;
                const active = previewKey === k && previewPlaying;
                return (
                  <div key={g.id} className="sw-group-card">
                    <div className="sw-group-head">
                      <span className="beat-guide-badge" style={{ backgroundColor: g.accent }}>
                        {g.broadLabel}
                      </span>
                      <button
                        type="button"
                        className="play-circle-btn"
                        onClick={() => playPreviewClip(k, g.audioUrl)}
                        aria-label={`播放 ${g.title}`}
                      >
                        {active ? <Pause size={15} /> : <Play size={15} />}
                      </button>
                    </div>
                    <h4>{g.title}</h4>
                    <div className="sw-group-insts">包含：{g.instruments}</div>
                    <p>{g.earCue}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Atlas: Strings (left) vs Winds (right) */
        <div className="sw-atlas-cols">
          <div className="sw-atlas-col">
            <div className="sw-atlas-col-head string">
              <h3>🎻 弦乐器家族（{stringItems.length} 种）</h3>
              <p>共性：通过弓擦、拨片/指弹或琴竹击弦使“琴弦”震动发声，无吹气声。</p>
            </div>
            <div className="sw-atlas-list">
              {stringItems.map((inst) => {
                const k = `atlas-${inst.id}`;
                const active = previewKey === k && previewPlaying;
                return (
                  <div key={inst.id} className={`sw-atlas-card ${active ? 'playing' : ''}`}>
                    <img src={assetUrl(inst.image)} alt={inst.name} />
                    <div className="sw-atlas-body">
                      <div className="sw-atlas-title">
                        <strong>{inst.name}</strong>
                        <span className="beat-genre-tag">{inst.subFamily}</span>
                      </div>
                      <div className="sw-atlas-mech">{inst.mechanism}</div>
                      <p>{inst.earCue}</p>
                    </div>
                    <button
                      type="button"
                      className="play-circle-btn"
                      onClick={() => playPreviewClip(k, inst.audioUrl)}
                      aria-label={`试听 ${inst.name}`}
                    >
                      {active ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="sw-atlas-col">
            <div className="sw-atlas-col-head wind">
              <h3>🎺 管类乐器家族（{windItems.length} 种）</h3>
              <p>共性：气息吹入管腔激振空气柱（或哨片/笛膜），常见吐音气口或金属管鸣。</p>
            </div>
            <div className="sw-atlas-list">
              {windItems.map((inst) => {
                const k = `atlas-${inst.id}`;
                const active = previewKey === k && previewPlaying;
                return (
                  <div key={inst.id} className={`sw-atlas-card ${active ? 'playing' : ''}`}>
                    <img src={assetUrl(inst.image)} alt={inst.name} />
                    <div className="sw-atlas-body">
                      <div className="sw-atlas-title">
                        <strong>{inst.name}</strong>
                        <span className="beat-genre-tag">{inst.subFamily}</span>
                      </div>
                      <div className="sw-atlas-mech">{inst.mechanism}</div>
                      <p>{inst.earCue}</p>
                    </div>
                    <button
                      type="button"
                      className="play-circle-btn"
                      onClick={() => playPreviewClip(k, inst.audioUrl)}
                      aria-label={`试听 ${inst.name}`}
                    >
                      {active ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
