import React, { useEffect, useState } from 'react';
import { Headphones, GraduationCap, Music, Sparkles, Activity, Scale } from 'lucide-react';
import { ListenMode } from './components/ListenMode';
import { BeatMode } from './components/BeatMode';
import { StringsVsWindsMode } from './components/StringsVsWindsMode';
import { PracticeMode } from './components/PracticeMode';
import { MockExamResult } from './types';
import { loadProgress, saveProgress } from './utils/quizEngine';
import { INSTRUMENTS, TRACKS } from './data/catalog';
import { QUESTIONS } from './data/questions';

type TopTab = 'listen' | 'beat' | 'strings_winds' | 'practice';

export const App: React.FC = () => {
  const [tab, setTab] = useState<TopTab>('listen');
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [mockHistory, setMockHistory] = useState<MockExamResult[]>([]);

  useEffect(() => {
    const p = loadProgress();
    setWrongIds(p.wrongIds);
    setMasteredIds(p.masteredIds);
    setMockHistory(p.mockHistory);
  }, []);

  const persist = (nextWrong: string[], nextMastered: string[], nextHistory: MockExamResult[]) => {
    setWrongIds(nextWrong);
    setMasteredIds(nextMastered);
    setMockHistory(nextHistory);
    saveProgress(nextWrong, nextMastered, nextHistory);
  };

  const handleRecordAnswer = (questionId: string, correct: boolean) => {
    if (correct) {
      const nextWrong = wrongIds.filter((id) => id !== questionId);
      const nextMastered = masteredIds.includes(questionId)
        ? masteredIds
        : [...masteredIds, questionId];
      persist(nextWrong, nextMastered, mockHistory);
    } else {
      const nextWrong = wrongIds.includes(questionId) ? wrongIds : [...wrongIds, questionId];
      const nextMastered = masteredIds.filter((id) => id !== questionId);
      persist(nextWrong, nextMastered, mockHistory);
    }
  };

  const handleFinishMockExam = (result: MockExamResult) => {
    persist(wrongIds, masteredIds, [result, ...mockHistory]);
  };

  const handleClearWrongBook = () => {
    persist([], masteredIds, mockHistory);
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <div className="brand">
            <div className="brand-icon">
              <Music size={22} />
            </div>
            <div>
              <h1>贵阳中考音乐 · 复习专练系统</h1>
              <p className="brand-meta">
                收录 {INSTRUMENTS.length} 种乐器 · {TRACKS.length} 段精选音频 · {QUESTIONS.length} 道全真试题
              </p>
            </div>
          </div>

          <nav className="main-tabs" aria-label="主模式切换">
            <button
              type="button"
              className={`main-tab ${tab === 'listen' ? 'active' : ''}`}
              onClick={() => setTab('listen')}
            >
              <Headphones size={17} />
              <span>磨耳朵听歌馆</span>
            </button>
            <button
              type="button"
              className={`main-tab ${tab === 'beat' ? 'active' : ''}`}
              onClick={() => setTab('beat')}
            >
              <Activity size={17} />
              <span>听节拍专题</span>
            </button>
            <button
              type="button"
              className={`main-tab ${tab === 'strings_winds' ? 'active' : ''}`}
              onClick={() => setTab('strings_winds')}
            >
              <Scale size={17} />
              <span>弦管辨音专题</span>
            </button>
            <button
              type="button"
              className={`main-tab ${tab === 'practice' ? 'active' : ''}`}
              onClick={() => setTab('practice')}
            >
              <GraduationCap size={17} />
              <span>中考刷题实战</span>
              {wrongIds.length > 0 && <span className="nav-badge">{wrongIds.length}</span>}
            </button>
          </nav>

          <div className="header-pill">
            <Sparkles size={14} /> 适配贵阳机考标准
          </div>
        </div>
      </header>

      <main className="main-content">
        {tab === 'listen' ? (
          <ListenMode />
        ) : tab === 'beat' ? (
          <BeatMode />
        ) : tab === 'strings_winds' ? (
          <StringsVsWindsMode />
        ) : (
          <PracticeMode
            wrongIds={wrongIds}
            masteredIds={masteredIds}
            mockHistory={mockHistory}
            onRecordAnswer={handleRecordAnswer}
            onFinishMockExam={handleFinishMockExam}
            onClearWrongBook={handleClearWrongBook}
          />
        )}
      </main>
    </div>
  );
};

export default App;
