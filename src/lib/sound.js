let ctx = null;
function ac() {
  if (typeof window === 'undefined') return null;
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function playTone(freq, dur = 0.08, type = 'triangle', vol = 0.05, slide = null) {
  const c = ac(); if (!c) return;
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.01);
}
export function sfxMerge(val, on) { if (on) playTone(260 + Math.min(800, Math.log2(val) * 65), 0.09, 'sine', 0.05, 380 + Math.min(800, Math.log2(val) * 70)); }
export function sfxSkill(on) { if (on) { playTone(520, 0.12, 'triangle', 0.06, 980); setTimeout(() => playTone(780, 0.14, 'sine', 0.05, 1180), 60); } }
