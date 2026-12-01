import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { INSTRUMENTS, TRACKS } from '../data/catalog';
import { QUESTIONS } from '../data/questions';
import { computeGrade, generateGuiyangMockExam, prepareQuestion } from './quizEngine';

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
});

describe('Quiz Engine', () => {
  it('prepareQuestion preserves answerId and re-labels positional placeholders', () => {
    const rhythmQ = QUESTIONS.find((q) => q.category === 'rhythm_score')!;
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

  it('computeGrade maps Guiyang A/B/C/D thresholds accurately', () => {
    expect(computeGrade(9, 10)).toBe('A');
    expect(computeGrade(7, 10)).toBe('B');
    expect(computeGrade(6, 10)).toBe('C');
    expect(computeGrade(5, 10)).toBe('D');
  });
});
