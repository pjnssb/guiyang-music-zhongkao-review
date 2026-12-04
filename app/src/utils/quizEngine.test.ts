import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { INSTRUMENTS, TRACKS } from '../data/catalog';
import { BEAT_METAS, BEAT_TRACKS } from '../data/beats';
import { CONFUSABLE_PAIRS, ENSEMBLE_GROUP_SAMPLES, SW_BY_ID, SW_INSTRUMENTS } from '../data/stringsVsWinds';
import { QUESTIONS } from '../data/questions';
import { computeGrade, generateGuiyangMockExam, generateSchoolMockExam, prepareQuestion } from './quizEngine';
import { assetUrl } from './assetUrl';

const publicDir = path.resolve(__dirname, '../../public');

describe('Media & Asset Integrity', () => {
  it('all instrument images and audio paths exist in public/', () => {
    expect(INSTRUMENTS.length).toBe(34);
    for (const inst of INSTRUMENTS) {
      expect(fs.existsSync(path.join(publicDir, inst.image))).toBe(true);
      expect(fs.existsSync(path.join(publicDir, inst.soloAudio))).toBe(true);
      if (inst.pieceAudio) {
        expect(fs.existsSync(path.join(publicDir, inst.pieceAudio))).toBe(true);
      }
    }
  });

  it('all catalog tracks point to existing audio and optional score images', () => {
    expect(TRACKS.length).toBeGreaterThanOrEqual(100);
    for (const t of TRACKS) {
      expect(fs.existsSync(path.join(publicDir, t.audioUrl))).toBe(true);
      if (t.scoreImage) {
        expect(fs.existsSync(path.join(publicDir, t.scoreImage))).toBe(true);
      }
    }
  });

  it('all question assets exist and every question has a valid answerId', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(90);
    const seen = new Set<string>();
    for (const q of QUESTIONS) {
      expect(seen.has(q.id)).toBe(false);
      seen.add(q.id);
      if (q.audioUrl) {
        expect(fs.existsSync(path.join(publicDir, q.audioUrl))).toBe(true);
      }
      if (q.promptImage) {
        expect(fs.existsSync(path.join(publicDir, q.promptImage))).toBe(true);
      }
      expect(q.options.length).toBe(4);
      const optionIds = q.options.map((o) => o.id);
      expect(optionIds).toContain(q.answerId);
      for (const opt of q.options) {
        if (opt.image) {
          expect(fs.existsSync(path.join(publicDir, opt.image))).toBe(true);
        }
      }
    }
  });

  it('all beat tracks exist in public/ and cover 2/4, 3/4, 4/4 only', () => {
    expect(BEAT_TRACKS.length).toBeGreaterThanOrEqual(24);
    expect(BEAT_METAS.map((m) => m.id)).toEqual(['2/4', '3/4', '4/4']);
    const seenIds = new Set<string>();
    const coveredBeats = new Set<string>();
    for (const tr of BEAT_TRACKS) {
      expect(seenIds.has(tr.id)).toBe(false);
      seenIds.add(tr.id);
      coveredBeats.add(tr.beat);
      expect(fs.existsSync(path.join(publicDir, tr.audioUrl))).toBe(true);
      if (tr.scoreImage) {
        expect(fs.existsSync(path.join(publicDir, tr.scoreImage))).toBe(true);
      }
    }
    for (const meta of BEAT_METAS) {
      expect(coveredBeats.has(meta.id)).toBe(true);
    }
  });

  it('all strings vs winds assets and confusable pairs exist', () => {
    expect(SW_INSTRUMENTS.length).toBe(25);
    for (const inst of SW_INSTRUMENTS) {
      expect(fs.existsSync(path.join(publicDir, inst.image))).toBe(true);
      expect(fs.existsSync(path.join(publicDir, inst.audioUrl))).toBe(true);
      if (inst.pieceAudioUrl) {
        expect(fs.existsSync(path.join(publicDir, inst.pieceAudioUrl))).toBe(true);
      }
      for (const cid of inst.confusableWith) {
        expect(SW_BY_ID[cid]).toBeDefined();
      }
    }
    for (const pair of CONFUSABLE_PAIRS) {
      expect(SW_BY_ID[pair.leftId]?.broad).toBe('string');
      expect(SW_BY_ID[pair.rightId]?.broad).toBe('wind');
    }
    for (const grp of ENSEMBLE_GROUP_SAMPLES) {
      expect(fs.existsSync(path.join(publicDir, grp.audioUrl))).toBe(true);
    }
  });
});

describe('Quiz Engine', () => {
  it('prepareQuestion preserves answerId and re-labels positional placeholders', () => {
    const rhythmQ = QUESTIONS.find((q) => q.category === 'rhythm_score' && q.kind === 'image')!;
    const prepared = prepareQuestion(rhythmQ, () => 0.123);
    expect(prepared.options.map((o) => o.id)).toContain(prepared.answerId);
    expect(prepared.options.map((o) => o.label)).toEqual(['选项 A', '选项 B', '选项 C', '选项 D']);
  });

  it('generateGuiyangMockExam returns 10 balanced unique questions', () => {
    const exam = generateGuiyangMockExam(QUESTIONS, () => 0.42);
    expect(exam).toHaveLength(10);
    const ids = new Set(exam.map((q) => q.id));
    expect(ids.size).toBe(10);
    expect(exam.filter((q) => q.category === 'instrument_image')).toHaveLength(2);
    expect(exam.filter((q) => q.category === 'rhythm_score')).toHaveLength(1);
    expect(exam.filter((q) => q.category === 'melody_score')).toHaveLength(1);
  });

  it('generateSchoolMockExam returns 20 unique school-style questions including blank rhythm and 4-clip opera', () => {
    const exam = generateSchoolMockExam(QUESTIONS, () => 0.37);
    expect(exam).toHaveLength(20);
    const ids = new Set(exam.map((q) => q.id));
    expect(ids.size).toBe(20);
    expect(exam[0].id.startsWith('qi-scene-')).toBe(true);
    expect(exam[1].id.startsWith('qt-score-')).toBe(true);
    expect(exam[10].id.startsWith('qo-seq-')).toBe(true);
    expect(exam[18].id.startsWith('qr-blank-')).toBe(true);
  });

  it('computeGrade maps Guiyang A/B/C/D thresholds accurately', () => {
    expect(computeGrade(9, 10)).toBe('A');
    expect(computeGrade(7, 10)).toBe('B');
    expect(computeGrade(6, 10)).toBe('C');
    expect(computeGrade(5, 10)).toBe('D');
  });

  it('assetUrl resolves root-relative paths against custom GitHub Pages base', () => {
    expect(assetUrl('/media/foo.mp3', '/')).toBe('/media/foo.mp3');
    expect(assetUrl('/media/foo.mp3', '/guiyang-music-zhongkao-review/')).toBe(
      '/guiyang-music-zhongkao-review/media/foo.mp3'
    );
    expect(assetUrl('exam/bar.jpg', '/repo')).toBe('/repo/exam/bar.jpg');
    expect(assetUrl('https://example.com/a.mp3', '/repo/')).toBe('https://example.com/a.mp3');
  });
});
