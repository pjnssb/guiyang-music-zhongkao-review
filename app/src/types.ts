export type ModuleId =
  | 'opera'
  | 'genre'
  | 'folk'
  | 'ensemble'
  | 'instrument'
  | 'theory'
  | 'composer';

export interface InstrumentItem {
  id: string;
  name: string;
  origin: '中国民族乐器' | '西洋乐器';
  family: string;
  image: string;
  soloAudio: string;
  pieceAudio?: string;
  pieceName?: string;
  timbreNote: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  moduleId: ModuleId;
  category: string;
  subCategory?: string;
  audioUrl: string;
  composerOrArtist?: string;
  scoreImage?: string;
  instrumentId?: string;
  examTip: string;
}

export type QuestionCategory =
  | 'instrument_image'
  | 'instrument_text'
  | 'rhythm_score'
  | 'melody_score'
  | 'beat'
  | 'opera'
  | 'folk'
  | 'genre_form'
  | 'theory_composer';

export interface QuestionOption {
  id: string;
  label: string;
  image?: string;
  subLabel?: string;
}

export interface Question {
  id: string;
  category: QuestionCategory;
  categoryLabel: string;
  kind: 'image' | 'text';
  prompt: string;
  audioUrl?: string;
  promptImage?: string;
  hideImageLabels?: boolean;
  options: QuestionOption[];
  answerId: string;
  explanation: string;
  knowledgeTag: string;
}

export interface PracticeRecord {
  questionId: string;
  selectedId: string;
  correct: boolean;
  timestamp: number;
}

export interface MockExamResult {
  id: string;
  date: number;
  score: number;
  total: number;
  grade: 'A' | 'B' | 'C' | 'D';
  durationSec: number;
}
