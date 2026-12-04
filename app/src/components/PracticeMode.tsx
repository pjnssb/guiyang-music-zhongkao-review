import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Award,
  BookmarkX,
  ArrowRight,
  ArrowLeft,
  Volume2,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { assetUrl } from '../utils/assetUrl';
import { MockExamResult, Question, QuestionCategory } from '../types';
import {
  computeGrade,
  generateGuiyangMockExam,
  generateSchoolMockExam,
  prepareQuestion,
  shuffleArray,
} from '../utils/quizEngine';

interface PracticeModeProps {
  wrongIds: string[];
  masteredIds: string[];
  mockHistory: MockExamResult[];
  onRecordAnswer: (questionId: string, correct: boolean) => void;
  onFinishMockExam: (result: MockExamResult) => void;
  onClearWrongBook: () => void;
}

const CATEGORY_CARDS: Array<{
  id: QuestionCategory | 'all';
  title: string;
  desc: string;
  tag: string;
}> = [
  { id: 'instrument_image', title: '听音辨乐器 & 演奏画面', desc: '全盲听不剧透曲名，结合实拍乐器图与演奏画面选出正确答案', tag: '图片题' },
  { id: 'instrument_text', title: '看谱听音辨乐器 & 分组', desc: '看无标题简谱片段听音选主奏乐器，以及西洋/民族乐器组别辨析', tag: '看谱/文字' },
  { id: 'rhythm_score', title: '听节奏补全小节 & 选节奏谱', desc: '包含“补全括号缺失小节”与“听节奏选四选一节奏谱”两类真卷视谱题', tag: '音乐实践' },
  { id: 'melody_score', title: '听旋律选简谱 & 舞台/影视图', desc: '盲听片段选出吻合的简谱，以及匹配舞台剧照与经典影视剧照', tag: '识谱/画面' },
  { id: 'beat', title: '听节拍与强弱规律', desc: '盲听不提示歌名，辨别 2/4、3/4、4/4 拍号及其强弱规律', tag: '节拍专项' },
  { id: 'opera', title: '戏曲四连听排序 & 行当盲听', desc: '含连续听四个戏曲片段选剧种顺序，及单段剧种/京剧行当盲听', tag: '戏曲专项' },
  { id: 'folk', title: '民歌情境题 & 西南非遗盲听', desc: '含生活情境阅读题（“清泉般闪光的音乐”等）及中外民歌盲听', tag: '情境/非遗' },
  { id: 'genre_form', title: '体裁判断、表演与演唱形式', desc: '对标真卷第3/4/5/12/16题：体裁概念盲听、民间器乐体裁、表演/演唱形式', tag: '综合听辨' },
  { id: 'theory_composer', title: '乐句数、创作手法、装饰/变音记号', desc: '对标真卷第6-10/13题：盲听数乐句、无剧透简谱辨创作手法与记号、作曲家', tag: '高频考点' },
];

type SessionMode = 'lobby' | 'practice' | 'mock' | 'mock_review';

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PracticeMode: React.FC<PracticeModeProps> = ({
  wrongIds,
  masteredIds,
  mockHistory,
  onRecordAnswer,
  onFinishMockExam,
  onClearWrongBook,
}) => {
  const [mode, setMode] = useState<SessionMode>('lobby');
  const [sessionTitle, setSessionTitle] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [questionCountPref, setQuestionCountPref] = useState<number>(10);
  const [showHelperLabels, setShowHelperLabels] = useState(false);
  const [autoPlayAudio, setAutoPlayAudio] = useState(true);

  // Mock exam timer (10 mins = 600s)
  const [timeLeft, setTimeLeft] = useState(600);
  const [mockStartTime, setMockStartTime] = useState(0);
  const [lastMockResult, setLastMockResult] = useState<MockExamResult | null>(null);

  // Inline audio player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);

  const currentQ = questions[currentIdx] || null;

  // Timer tick for mock exam
  useEffect(() => {
    if (mode !== 'mock') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  // Auto-submit if mock timer hits 0
  useEffect(() => {
    if (mode === 'mock' && timeLeft === 0 && questions.length > 0) {
      submitMockExam();
    }
  }, [mode, timeLeft]);

  // Reset and optionally play audio when switching question
  useEffect(() => {
    const el = audioRef.current;
    setAudioProgress(0);
    setAudioDuration(0);
    setIsPlaying(false);
    if (!el || !currentQ?.audioUrl) return;
    el.pause();
    el.currentTime = 0;
    if (autoPlayAudio && (mode === 'practice' || mode === 'mock')) {
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [currentIdx, currentQ?.id, mode]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
  };

  const toggleAudio = () => {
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

  const replayAudio = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    el.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const startCategoryPractice = (cat: QuestionCategory | 'all', title: string) => {
    const pool = cat === 'all' ? QUESTIONS : QUESTIONS.filter((q) => q.category === cat);
    const shuffled = shuffleArray(pool);
    const limit = questionCountPref === 0 ? shuffled.length : Math.min(questionCountPref, shuffled.length);
    const prepared = shuffled.slice(0, limit).map((q) => prepareQuestion(q));
    setQuestions(prepared);
    setSessionTitle(title);
    setAnswers({});
    setCurrentIdx(0);
    setMode('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startWrongBookPractice = () => {
    const wrongPool = QUESTIONS.filter((q) => wrongIds.includes(q.id));
    if (wrongPool.length === 0) return;
    const prepared = shuffleArray(wrongPool).map((q) => prepareQuestion(q));
    setQuestions(prepared);
    setSessionTitle(`错题本消灭战（${prepared.length} 题）`);
    setAnswers({});
    setCurrentIdx(0);
    setMode('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMockExam = () => {
    const exam = generateGuiyangMockExam(QUESTIONS);
    setQuestions(exam);
    setSessionTitle('贵阳中考音乐 · 10题全真模拟');
    setAnswers({});
    setCurrentIdx(0);
    setTimeLeft(600);
    setMockStartTime(Date.now());
    setLastMockResult(null);
    setMode('mock');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startSchoolMockExam = () => {
    const exam = generateSchoolMockExam(QUESTIONS);
    setQuestions(exam);
    setSessionTitle('校考真卷同款 · 20题全真模拟（12.3卷型）');
    setAnswers({});
    setCurrentIdx(0);
    setTimeLeft(1200);
    setMockStartTime(Date.now());
    setLastMockResult(null);
    setMode('mock');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOption = (optionId: string) => {
    if (!currentQ) return;
    if (mode === 'practice') {
      // Lock answer in practice mode so user gets immediate feedback
      if (answers[currentQ.id]) return;
      setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
      onRecordAnswer(currentQ.id, optionId === currentQ.answerId);
    } else if (mode === 'mock') {
      setAnswers((prev) => ({ ...prev, [currentQ.id]: optionId }));
    }
  };

  const submitMockExam = () => {
    stopAudio();
    let correctCount = 0;
    for (const q of questions) {
      const ok = answers[q.id] === q.answerId;
      if (ok) correctCount += 1;
      onRecordAnswer(q.id, ok);
    }
    const elapsed = Math.max(1, Math.round((Date.now() - mockStartTime) / 1000));
    const result: MockExamResult = {
      id: `mock-${Date.now()}`,
      date: Date.now(),
      score: correctCount,
      total: questions.length,
      grade: computeGrade(correctCount, questions.length),
      durationSec: elapsed,
    };
    setLastMockResult(result);
    onFinishMockExam(result);
    setCurrentIdx(0);
    setMode('mock_review');
  };

  const statsByCategory = useMemo(() => {
    const map = new Map<string, { total: number; mastered: number }>();
    for (const q of QUESTIONS) {
      const entry = map.get(q.category) || { total: 0, mastered: 0 };
      entry.total += 1;
      if (masteredIds.includes(q.id)) entry.mastered += 1;
      map.set(q.category, entry);
    }
    return map;
  }, [masteredIds]);

  const practiceSummary = useMemo(() => {
    if (mode !== 'practice') return null;
    const answeredCount = Object.keys(answers).length;
    const correctCount = questions.filter((q) => answers[q.id] === q.answerId).length;
    return { answeredCount, correctCount, allDone: answeredCount === questions.length && questions.length > 0 };
  }, [mode, answers, questions]);

  // ========================
  // LOBBY VIEW
  // ========================
  if (mode === 'lobby') {
    return (
      <div className="practice-lobby">
        {/* Hero Mock Exam Banner */}
        <div className="mock-hero-card">
          <div className="mock-hero-text">
            <div className="pill-accent">对标贵阳一实中 12.3 素养测试卷 + 中考上机标准</div>
            <h2>全盲听不剧透 · 真卷同款模拟考场</h2>
            <p>
              全部题目已按校考真卷重构：<strong>题干不透歌名、图片不漏答案</strong>，涵盖演奏画面选图、看谱辨乐器、戏曲四连听排序、剧照/影视匹配、情境材料题及“听节奏补全括号小节”。
            </p>
            <div className="mock-hero-actions">
              <button type="button" className="primary-btn large" onClick={startSchoolMockExam}>
                <Award size={18} /> 20 题校考同款模拟卷
              </button>
              <button type="button" className="secondary-btn large" onClick={startMockExam}>
                10 题贵阳机考模拟
              </button>
              <button
                type="button"
                className="secondary-btn large"
                onClick={() => startCategoryPractice('all', '全题库随机综合刷题')}
              >
                全题库自由刷题（共 {QUESTIONS.length} 题）
              </button>
            </div>
          </div>

          <div className="mock-stats-box">
            <div className="stat-item">
              <span className="stat-val">{masteredIds.length}</span>
              <span className="stat-lbl">已掌握题目 / {QUESTIONS.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-val warn">{wrongIds.length}</span>
              <span className="stat-lbl">错题本待消灭</span>
            </div>
            <div className="stat-item">
              <span className="stat-val">{mockHistory[0]?.grade || '—'}</span>
              <span className="stat-lbl">最近模拟等级</span>
            </div>
          </div>
        </div>

        {/* Wrong Book Row */}
        {wrongIds.length > 0 && (
          <div className="wrong-banner">
            <div className="wrong-info">
              <BookmarkX size={20} />
              <div>
                <strong>错题本中有 {wrongIds.length} 道待巩固题目</strong>
                <span>答对后会自动移出错题本，考前重点清零！</span>
              </div>
            </div>
            <div className="wrong-actions">
              <button type="button" className="primary-btn" onClick={startWrongBookPractice}>
                立即重练错题
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={onClearWrongBook}
                title="清空错题本"
              >
                <Trash2 size={15} /> 清空
              </button>
            </div>
          </div>
        )}

        {/* Settings Bar */}
        <div className="practice-settings-bar">
          <div className="setting-group">
            <SlidersHorizontal size={15} />
            <span>专项练习题量：</span>
            {[
              { val: 10, label: '10 题' },
              { val: 20, label: '20 题' },
              { val: 0, label: '全部题目' },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                className={`filter-chip ${questionCountPref === opt.val ? 'active' : ''}`}
                onClick={() => setQuestionCountPref(opt.val)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`toggle-pill ${autoPlayAudio ? 'active' : ''}`}
            onClick={() => setAutoPlayAudio((a) => !a)}
          >
            <Volume2 size={14} /> 切题自动播放音频：{autoPlayAudio ? '开' : '关'}
          </button>
        </div>

        {/* Category Cards Grid */}
        <h3 className="grid-heading">按题型专项突破</h3>
        <div className="category-grid">
          {CATEGORY_CARDS.map((cat) => {
            const st = statsByCategory.get(cat.id) || { total: 0, mastered: 0 };
            return (
              <button
                key={cat.id}
                type="button"
                className="category-card"
                onClick={() => startCategoryPractice(cat.id as QuestionCategory, cat.title)}
              >
                <div className="cat-top">
                  <span className="cat-tag">{cat.tag}</span>
                  <span className="cat-progress">
                    已掌握 {st.mastered}/{st.total}
                  </span>
                </div>
                <h4>{cat.title}</h4>
                <p>{cat.desc}</p>
                <div className="cat-footer">
                  <span>共 {st.total} 题</span>
                  <span className="cat-go">
                    开始练习 <ArrowRight size={14} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mock History */}
        {mockHistory.length > 0 && (
          <div className="mock-history-section">
            <h3>最近模拟考记录</h3>
            <div className="history-chips">
              {mockHistory.slice(0, 6).map((h) => (
                <div key={h.id} className="history-chip">
                  <span className={`grade-pill grade-${h.grade}`}>{h.grade} 等</span>
                  <span>
                    {h.score}/{h.total} 题 · {Math.floor(h.durationSec / 60)}分{h.durationSec % 60}秒
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========================
  // ACTIVE QUIZ / MOCK / REVIEW VIEW
  // ========================
  if (!currentQ) return null;

  const selectedId = answers[currentQ.id];
  const isPracticeAnswered = mode === 'practice' && Boolean(selectedId);
  const showResult = isPracticeAnswered || mode === 'mock_review';
  const isCorrect = selectedId === currentQ.answerId;

  return (
    <div className="quiz-workspace">
      {/* Top Bar */}
      <div className="quiz-header">
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            stopAudio();
            setMode('lobby');
          }}
        >
          <ArrowLeft size={16} /> 返回选题大厅
        </button>

        <div className="quiz-header-center">
          <span className="quiz-session-title">{sessionTitle}</span>
          <span className="quiz-step-counter">
            第 {currentIdx + 1} / {questions.length} 题
          </span>
        </div>

        <div className="quiz-header-right">
          {mode === 'mock' && (
            <div className={`timer-badge ${timeLeft < 60 ? 'urgent' : ''}`}>
              <Clock size={15} /> {formatTimer(timeLeft)}
            </div>
          )}
          {currentQ.category === 'instrument_image' && (
            <button
              type="button"
              className="chip-btn"
              onClick={() => setShowHelperLabels((s) => !s)}
              title="切换是否在选择前显示乐器名称"
            >
              {showHelperLabels ? <Eye size={14} /> : <EyeOff size={14} />}
              {showHelperLabels ? '隐藏图名(考场)' : '显示图名(辅助)'}
            </button>
          )}
        </div>
      </div>

      {/* Mock Review Grade Banner */}
      {mode === 'mock_review' && lastMockResult && (
        <div className="review-banner">
          <div className={`grade-circle grade-${lastMockResult.grade}`}>
            {lastMockResult.grade}
          </div>
          <div className="review-summary-text">
            <h3>
              模拟考完成！答对 {lastMockResult.score} / {lastMockResult.total} 题（等级：
              {lastMockResult.grade} 等）
            </h3>
            <p>
              用时 {Math.floor(lastMockResult.durationSec / 60)} 分 {lastMockResult.durationSec % 60}{' '}
              秒。点击下方题号可逐题回听音频与查看详细解析。
            </p>
          </div>
          <button
            type="button"
            className="primary-btn"
            onClick={lastMockResult.total === 20 ? startSchoolMockExam : startMockExam}
          >
            再考一套
          </button>
        </div>
      )}

      {/* Question Number Strip */}
      <div className="q-nav-strip">
        {questions.map((q, idx) => {
          const ans = answers[q.id];
          let cls = 'q-dot';
          if (idx === currentIdx) cls += ' current';
          if (mode === 'mock') {
            if (ans) cls += ' filled';
          } else {
            if (ans) cls += ans === q.answerId ? ' correct' : ' wrong';
            else if (mode === 'mock_review') cls += ' wrong';
          }
          return (
            <button
              key={q.id}
              type="button"
              className={cls}
              onClick={() => setCurrentIdx(idx)}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Question Card */}
      <div className="question-card">
        <div className="question-meta-row">
          <span className="q-cat-badge">{currentQ.categoryLabel}</span>
          {showResult && <span className="q-tag-badge">{currentQ.knowledgeTag}</span>}
        </div>

        <h3 className="question-prompt">{currentQ.prompt}</h3>

        {/* Inline Audio Player */}
        {currentQ.audioUrl && (
          <div className="inline-audio-box">
            <audio
              ref={audioRef}
              src={assetUrl(currentQ.audioUrl)}
              onTimeUpdate={(e) => setAudioProgress(e.currentTarget.currentTime)}
              onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
              onEnded={() => setIsPlaying(false)}
            />
            <button
              type="button"
              className={`audio-play-circle ${isPlaying ? 'playing' : ''}`}
              onClick={toggleAudio}
            >
              {isPlaying ? <Pause size={22} /> : <Play size={22} />}
            </button>
            <div className="inline-audio-track">
              <div className="inline-audio-top">
                <span>{isPlaying ? '正在播放考题音频...' : '点击左侧按钮播放考题音频'}</span>
                <span className="time-label">
                  {formatTimer(Math.floor(audioProgress))} / {formatTimer(Math.floor(audioDuration))}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={audioDuration || 100}
                step={0.1}
                value={Math.min(audioProgress, audioDuration || 100)}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setAudioProgress(v);
                  if (audioRef.current) audioRef.current.currentTime = v;
                }}
                className="seek-slider"
              />
            </div>
            <button type="button" className="chip-btn" onClick={replayAudio} title="从头重听">
              <RotateCcw size={14} /> 重听
            </button>
          </div>
        )}

        {/* Optional Prompt Notation/Diagram Image */}
        {currentQ.promptImage && (
          <div className="prompt-image-box">
            <img src={assetUrl(currentQ.promptImage)} alt="考题谱例图片" />
          </div>
        )}

        {/* Options Grid (Image vs Text) */}
        {currentQ.kind === 'image' ? (
          <div className="image-options-grid">
            {currentQ.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isSelected = selectedId === opt.id;
              const isAnswer = opt.id === currentQ.answerId;

              let cardCls = 'image-option-card';
              if (showResult) {
                if (isAnswer) cardCls += ' correct';
                else if (isSelected) cardCls += ' wrong';
              } else if (isSelected) {
                cardCls += ' selected';
              }

              const shouldShowName =
                !currentQ.hideImageLabels || showResult || showHelperLabels;

              return (
                <button
                  key={opt.id}
                  type="button"
                  className={cardCls}
                  onClick={() => handleSelectOption(opt.id)}
                >
                  <div className="opt-badge-corner">{letter}</div>
                  <div className="opt-img-frame">
                    <img src={assetUrl(opt.image || '')} alt={shouldShowName ? opt.label : `选项 ${letter}`} />
                  </div>
                  <div className="opt-img-caption">
                    {shouldShowName ? (
                      <>
                        <strong>{opt.label}</strong>
                        {opt.subLabel && <span>{opt.subLabel}</span>}
                      </>
                    ) : (
                      <span>选项 {letter}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="text-options-list">
            {currentQ.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isSelected = selectedId === opt.id;
              const isAnswer = opt.id === currentQ.answerId;

              let rowCls = 'text-option-btn';
              if (showResult) {
                if (isAnswer) rowCls += ' correct';
                else if (isSelected) rowCls += ' wrong';
              } else if (isSelected) {
                rowCls += ' selected';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  className={rowCls}
                  onClick={() => handleSelectOption(opt.id)}
                >
                  <span className="opt-letter">{letter}</span>
                  <span className="opt-text">{opt.label}</span>
                  {showResult && isAnswer && <CheckCircle2 size={18} className="opt-status-icon ok" />}
                  {showResult && isSelected && !isAnswer && (
                    <XCircle size={18} className="opt-status-icon bad" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Explanation Box */}
        {showResult && (
          <div className={`explanation-box ${isCorrect ? 'ok' : 'bad'}`}>
            <div className="exp-header">
              {isCorrect ? (
                <>
                  <CheckCircle2 size={18} /> <strong>回答正确！</strong>
                </>
              ) : (
                <>
                  <XCircle size={18} />{' '}
                  <strong>
                    {selectedId ? '回答有误' : '未作答'} · 正确答案：
                    {currentQ.options.find((o) => o.id === currentQ.answerId)?.label}
                  </strong>
                </>
              )}
            </div>
            <p>
              <Sparkles size={14} className="tip-icon" /> {currentQ.explanation}
            </p>
          </div>
        )}

        {/* Footer Navigation */}
        <div className="quiz-footer">
          <button
            type="button"
            className="secondary-btn"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          >
            上一题
          </button>

          {mode === 'practice' && practiceSummary?.allDone && (
            <div className="practice-done-pill">
              本组完成：{practiceSummary.correctCount} / {questions.length} 正确！
            </div>
          )}

          {mode === 'mock' ? (
            currentIdx < questions.length - 1 ? (
              <button
                type="button"
                className="primary-btn"
                onClick={() => setCurrentIdx((i) => i + 1)}
              >
                下一题 <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" className="primary-btn" onClick={submitMockExam}>
                交卷评分（{Object.keys(answers).length}/{questions.length} 已答）
              </button>
            )
          ) : currentIdx < questions.length - 1 ? (
            <button
              type="button"
              className="primary-btn"
              onClick={() => setCurrentIdx((i) => i + 1)}
            >
              下一题 <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                stopAudio();
                setMode('lobby');
              }}
            >
              完成并返回大厅
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
