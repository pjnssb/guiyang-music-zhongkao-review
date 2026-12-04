import { MockExamResult, Question, QuestionCategory } from '../types';

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function prepareQuestion(q: Question, rng: () => number = Math.random): Question {
  const shuffled = shuffleArray(q.options, rng).map((opt, idx) => {
    // Re-label positional placeholders like "选项 A" / "简谱 A" after shuffling
    if (/^(选项|简谱)\s+[A-D]$/.test(opt.label)) {
      const prefix = opt.label.startsWith('简谱') ? '简谱' : '选项';
      return { ...opt, label: `${prefix} ${OPTION_LETTERS[idx] ?? idx + 1}` };
    }
    return opt;
  });
  return { ...q, options: shuffled };
}

/**
 * Generates a 10-question Guiyang Zhongkao music mock exam covering all core categories.
 */
export function generateGuiyangMockExam(
  pool: Question[],
  rng: () => number = Math.random
): Question[] {
  const blueprint: Array<{ category: QuestionCategory; count: number }> = [
    { category: 'instrument_image', count: 2 },
    { category: 'instrument_text', count: 1 },
    { category: 'rhythm_score', count: 1 },
    { category: 'melody_score', count: 1 },
    { category: 'beat', count: 1 },
    { category: 'opera', count: 1 },
    { category: 'folk', count: 1 },
    { category: 'genre_form', count: 1 },
    { category: 'theory_composer', count: 1 },
  ];

  const picked: Question[] = [];
  const usedIds = new Set<string>();

  for (const slot of blueprint) {
    const candidates = shuffleArray(
      pool.filter((q) => q.category === slot.category && !usedIds.has(q.id)),
      rng
    );
    for (const q of candidates.slice(0, slot.count)) {
      picked.push(prepareQuestion(q, rng));
      usedIds.add(q.id);
    }
  }

  // Fallback fill to 10 if a custom pool has fewer in some category
  if (picked.length < 10) {
    const rest = shuffleArray(
      pool.filter((q) => !usedIds.has(q.id)),
      rng
    );
    for (const q of rest.slice(0, 10 - picked.length)) {
      picked.push(prepareQuestion(q, rng));
      usedIds.add(q.id);
    }
  }

  return picked;
}

/**
 * Generates a 20-question school-style music literacy mock exam matching the 12.3 paper blueprint:
 * 1-17 Music Literacy (scene, score-instrument, genre, ensemble, phrases, techniques, ornaments,
 * 4-clip opera sequence, vocal forms, accidentals, stage/movie matching, folk scenario) +
 * 18-20 Music Practice / Sight-reading (melody score, rhythm fill-in-blank, rhythm score).
 */
export function generateSchoolMockExam(
  pool: Question[],
  rng: () => number = Math.random
): Question[] {
  const pickOne = (predicate: (q: Question) => boolean, used: Set<string>): Question | null => {
    const candidates = shuffleArray(
      pool.filter((q) => !used.has(q.id) && predicate(q)),
      rng
    );
    if (candidates.length === 0) return null;
    used.add(candidates[0].id);
    return prepareQuestion(candidates[0], rng);
  };

  const slots: Array<(q: Question) => boolean> = [
    (q) => q.id.startsWith('qi-scene-'), // Q1 听音选演奏画面
    (q) => q.id.startsWith('qt-score-'), // Q2 听音看谱选乐器
    (q) => q.id.startsWith('qg-genre-'), // Q3 体裁判断（圆舞曲/进行曲/波尔卡/协奏曲）
    (q) => q.id.startsWith('qg-folkinst-'), // Q4 民间器乐体裁
    (q) => q.id.startsWith('qg-perf-'), // Q5 表演形式
    (q) => q.id.startsWith('qt2-phrase-'), // Q6 乐句数
    (q) => q.id.startsWith('qt2-phrase-'), // Q7 乐句数
    (q) => q.id.startsWith('qt2-tech-'), // Q8 创作手法
    (q) => q.id.startsWith('qt2-tech-'), // Q9 创作手法
    (q) => q.id.startsWith('qt2-orn-') || q.id.startsWith('qt2-mark-'), // Q10 装饰音/记号
    (q) => q.id.startsWith('qo-seq-'), // Q11 戏曲四连听排序
    (q) => q.id.startsWith('qg-vocal-'), // Q12 演唱形式
    (q) => q.id.startsWith('qt2-acc-'), // Q13 变音记号
    (q) => q.id.startsWith('qm-stage-'), // Q14 听旋律选舞台图片
    (q) => q.id.startsWith('qm-movie-'), // Q15 听音乐选影视图片
    (q) => q.id.startsWith('qg-vocal-'), // Q16 演唱形式
    (q) => q.id.startsWith('qf-scene-'), // Q17 民歌情境材料题
    (q) => q.category === 'melody_score' && /^qm-\d+$/.test(q.id), // Q18 听旋律选简谱
    (q) => q.id.startsWith('qr-blank-'), // Q19 听节奏补全括号缺失小节
    (q) => q.category === 'rhythm_score' && /^qr-\d+$/.test(q.id), // Q20 听节奏选节奏谱
  ];

  const picked: Question[] = [];
  const usedIds = new Set<string>();

  for (const pred of slots) {
    const q = pickOne(pred, usedIds);
    if (q) picked.push(q);
  }

  if (picked.length < 20) {
    const rest = shuffleArray(
      pool.filter((q) => !usedIds.has(q.id)),
      rng
    );
    for (const q of rest.slice(0, 20 - picked.length)) {
      picked.push(prepareQuestion(q, rng));
      usedIds.add(q.id);
    }
  }

  return picked;
}

export function computeGrade(score: number, total: number): 'A' | 'B' | 'C' | 'D' {
  if (total <= 0) return 'D';
  const ratio = score / total;
  if (ratio >= 0.85) return 'A';
  if (ratio >= 0.7) return 'B';
  if (ratio >= 0.6) return 'C';
  return 'D';
}

const STORAGE_KEYS = {
  WRONG_IDS: 'gy_music_wrong_ids_v1',
  MASTERED_IDS: 'gy_music_mastered_ids_v1',
  MOCK_HISTORY: 'gy_music_mock_history_v1',
};

export function loadProgress(): {
  wrongIds: string[];
  masteredIds: string[];
  mockHistory: MockExamResult[];
} {
  try {
    const wrongIds = JSON.parse(localStorage.getItem(STORAGE_KEYS.WRONG_IDS) || '[]');
    const masteredIds = JSON.parse(localStorage.getItem(STORAGE_KEYS.MASTERED_IDS) || '[]');
    const mockHistory = JSON.parse(localStorage.getItem(STORAGE_KEYS.MOCK_HISTORY) || '[]');
    return {
      wrongIds: Array.isArray(wrongIds) ? wrongIds : [],
      masteredIds: Array.isArray(masteredIds) ? masteredIds : [],
      mockHistory: Array.isArray(mockHistory) ? mockHistory : [],
    };
  } catch {
    return { wrongIds: [], masteredIds: [], mockHistory: [] };
  }
}

export function saveProgress(
  wrongIds: string[],
  masteredIds: string[],
  mockHistory: MockExamResult[]
): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WRONG_IDS, JSON.stringify(wrongIds));
    localStorage.setItem(STORAGE_KEYS.MASTERED_IDS, JSON.stringify(masteredIds));
    localStorage.setItem(STORAGE_KEYS.MOCK_HISTORY, JSON.stringify(mockHistory.slice(0, 30)));
  } catch {
    // ignore quota errors
  }
}
