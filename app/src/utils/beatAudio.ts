import { BEAT_META_MAP, BeatType } from '../data/beats';

/**
 * Plays a short synthesized 2-measure metronome click loop for the given meter
 * using Web Audio API so students can hear the strong / sub / weak beat pattern.
 * Returns a stop function.
 */
export function playMetronomePreview(
  beat: BeatType,
  onTick?: (beatIndexInMeasure: number, measureIndex: number) => void,
  onDone?: () => void
): () => void {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    onDone?.();
    return () => {};
  }

  const meta = BEAT_META_MAP[beat];
  const ctx = new AudioCtx();
  const intervalMs = (60 / meta.defaultBpm) * 1000;
  const totalMeasures = 2;
  const totalSteps = meta.beatsPerMeasure * totalMeasures;

  let step = 0;
  let stopped = false;
  const timers: number[] = [];

  const playClick = (level: 'strong' | 'sub' | 'weak') => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = level === 'strong' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(
      level === 'strong' ? 980 : level === 'sub' ? 760 : 560,
      now
    );

    const peak = level === 'strong' ? 0.35 : level === 'sub' ? 0.22 : 0.13;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  };

  const triggerStep = () => {
    if (stopped) return;
    if (step >= totalSteps) {
      cleanup();
      onDone?.();
      return;
    }
    const idxInMeasure = step % meta.beatsPerMeasure;
    const measureIdx = Math.floor(step / meta.beatsPerMeasure);
    playClick(meta.patternLevels[idxInMeasure]);
    onTick?.(idxInMeasure, measureIdx);
    step += 1;
    const t = window.setTimeout(triggerStep, intervalMs);
    timers.push(t);
  };

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    timers.forEach((id) => window.clearTimeout(id));
    ctx.close().catch(() => {});
  };

  triggerStep();
  return cleanup;
}

/**
 * Plays a single crisp tap click sound when the user taps the beat-counter button.
 */
export function playTapClick(isStrong: boolean): void {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isStrong ? 920 : 620, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(isStrong ? 0.25 : 0.15, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 150);
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

export interface BeatProgressStats {
  attemptsByBeat: Record<BeatType, { correct: number; total: number }>;
  wrongTrackIds: string[];
}

const BEAT_STORAGE_KEY = 'gy_music_beat_progress_v1';

const emptyStats = (): BeatProgressStats => ({
  attemptsByBeat: {
    '2/4': { correct: 0, total: 0 },
    '3/4': { correct: 0, total: 0 },
    '4/4': { correct: 0, total: 0 },
  },
  wrongTrackIds: [],
});

export function loadBeatProgress(): BeatProgressStats {
  try {
    const raw = localStorage.getItem(BEAT_STORAGE_KEY);
    if (!raw) return emptyStats();
    const parsed = JSON.parse(raw) as Partial<BeatProgressStats>;
    const base = emptyStats();
    if (parsed.attemptsByBeat) {
      for (const k of Object.keys(base.attemptsByBeat) as BeatType[]) {
        const v = parsed.attemptsByBeat[k];
        if (v && typeof v.correct === 'number' && typeof v.total === 'number') {
          base.attemptsByBeat[k] = { correct: v.correct, total: v.total };
        }
      }
    }
    if (Array.isArray(parsed.wrongTrackIds)) {
      base.wrongTrackIds = parsed.wrongTrackIds.filter((x): x is string => typeof x === 'string');
    }
    return base;
  } catch {
    return emptyStats();
  }
}

export function saveBeatProgress(stats: BeatProgressStats): void {
  try {
    localStorage.setItem(BEAT_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}
