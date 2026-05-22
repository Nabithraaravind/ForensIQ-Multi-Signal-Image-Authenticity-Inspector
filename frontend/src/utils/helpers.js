export function b64ToUrl(b64) {
  if (!b64) return null;
  return `data:image/png;base64,${b64}`;
}

export function scoreColor(score) {
  if (score < 35) return '#39ff14';
  if (score <= 65) return '#ffb800';
  return '#ff2d55';
}

export function statusClass(status) {
  const s = (status || '').toUpperCase();
  if (s === 'AUTHENTIC') return 'status-authentic';
  if (s === 'UNCERTAIN') return 'status-uncertain';
  return 'status-suspicious';
}

export function formatVerdict(verdict) {
  return verdict || 'UNKNOWN';
}

export const MODULE_META = {
  ela: { name: 'Error Level Analysis', icon: '🟥', code: 'ELA' },
  exif: { name: 'EXIF Metadata', icon: '📋', code: 'EXIF' },
  fft: { name: 'Frequency Domain', icon: '🌊', code: 'FFT' },
  noise: { name: 'Noise / LBP Texture', icon: '🎨', code: 'NOISE' },
};

export const PROGRESS_STEPS = [
  '[ELA] Computing compression deltas...',
  '[EXIF] Parsing metadata signatures...',
  '[FFT] Analyzing frequency spectrum...',
  '[NOISE] Measuring regional noise CV...',
  '[FUSION] Fusing multi-signal verdict...',
  '[LOCALIZE] Mapping suspicious regions...',
];
