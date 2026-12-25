import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Undo2, Trophy, Clock, Maximize2, Minimize2, Volume2, VolumeX, Sparkles, Shuffle, Hammer, Zap, Award } from 'lucide-react';
import { sfxMerge, sfxSkill } from '../lib/sound';

const THEMES = {
  emerald: { name: 'Emerald Lab', accent: '#10b981', ring: 'border-mint/50', high: 'from-amber-300 via-emerald-400 to-teal-400' },
  solar:   { name: 'Solar Gold',  accent: '#f59e0b', ring: 'border-amber-400/50', high: 'from-yellow-200 via-amber-400 to-orange-500' },
  cyber:   { name: 'Cyber Prism', accent: '#22d3ee', ring: 'border-cyan-400/50', high: 'from-cyan-300 via-sky-400 to-fuchsia-400' },
  royal:   { name: 'Royal Dusk',  accent: '#a855f7', ring: 'border-purple-400/50', high: 'from-fuchsia-300 via-purple-400 to-rose-400' },
};

const STYLES = {
  0: 'bg-lab/80 text-transparent border-rim/50',
  2: 'bg-[#15242d] text-slate-100 border-rim',
  4: 'bg-[#1b313b] text-emerald-100 border-mint/35',
  8: 'bg-[#0b4f3a] text-white border-emerald-400/50',
  16: 'bg-[#0f766e] text-white border-teal-300',
  32: 'bg-[#0284c7] text-white border-sky-300',
  64: 'bg-[#4f46e5] text-white border-indigo-300',
  128: 'bg-[#7c3aed] text-white border-purple-300',
  256: 'bg-[#b45309] text-amber-50 border-amber-300',
  512: 'bg-[#d97706] text-white border-amber-200',
  1024: 'bg-[#eab308] text-lab border-white',
  2048: 'bg-gradient-to-br from-amber-300 via-emerald-400 to-teal-400 text-lab border-white',
};

const MILESTONES = [
  { id: 't256', label: '256 Spark', check: (s) => s.maxTile >= 256 },
  { id: 't512', label: '512 Architect', check: (s) => s.maxTile >= 512 },
  { id: 't1024', label: '1024 Tactician', check: (s) => s.maxTile >= 1024 },
  { id: 't2048', label: '2048 Sovereign', check: (s) => s.maxTile >= 2048 },
  { id: 's5000', label: '5k Master', check: (s) => s.bestAny >= 5000 },
  { id: 'skills', label: 'Skill Master', check: (s) => s.skillsUsed >= 5 },
];

function addTile(g, size) {
  const empty = [];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (g[r][c] === 0) empty.push([r, c]);
  if (!empty.length) return g;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const n = g.map((row) => [...row]);
  n[r][c] = Math.random() < 0.88 ? 2 : 4;
  return n;
}
function makeGrid(size) {
  let g = Array.from({ length: size }, () => Array(size).fill(0));
  return addTile(addTile(g, size), size);
}
function slideLeft(row) {
  const nz = row.filter((x) => x !== 0);
  const out = []; let gain = 0; let top = 0; let merges = 0;
  for (let i = 0; i < nz.length; i++) {
    if (i < nz.length - 1 && nz[i] === nz[i + 1]) {
      const m = nz[i] * 2; out.push(m); gain += m; merges += 1; if (m > top) top = m; i++;
    } else out.push(nz[i]);
  }
  while (out.length < row.length) out.push(0);
  return { row: out, gain, top, merges };
}
function rotCW(g) { return g[0].map((_, c) => g.map((r) => r[c]).reverse()); }
function stepMove(grid, dir, size) {
  const turns = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let w = grid.map((r) => [...r]);
  for (let i = 0; i < turns; i++) w = rotCW(w);
  let gain = 0, top = 0, merges = 0;
  const moved = w.map((row) => { const res = slideLeft(row); gain += res.gain; merges += res.merges; if (res.top > top) top = res.top; return res.row; });
  let out = moved;
  for (let i = 0; i < (4 - turns) % 4; i++) out = rotCW(out);
  const changed = JSON.stringify(out) !== JSON.stringify(grid);
  return { grid: changed ? addTile(out, size) : grid, gain, top, merges, changed };
}
function canMove(g, size) {
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    if (g[r][c] === 0) return true;
    if (c < size - 1 && g[r][c] === g[r][c + 1]) return true;
    if (r < size - 1 && g[r][c] === g[r + 1][c]) return true;
  }
  return false;
}
function loadMeta() {
  try { return { maxTile: 0, bestAny: 0, skillsUsed: 0, theme: 'emerald', ...JSON.parse(localStorage.getItem('cml_meta_v2') || '{}') }; }
  catch { return { maxTile: 0, bestAny: 0, skillsUsed: 0, theme: 'emerald' }; }
}

export function PlayPage() {
  const [params, setParams] = useSearchParams();
  const mode = ['classic', 'master', 'blitz'].includes(params.get('mode')) ? params.get('mode') : 'classic';
  const size = mode === 'master' ? 5 : 4;
  const bestKey = `cml_best_${mode}_v1`;

  const [grid, setGrid] = useState(() => makeGrid(size));
  const [prev, setPrev] = useState(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(bestKey) || 0));
  const [meta, setMeta] = useState(loadMeta);
  const [energy, setEnergy] = useState(40);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [over, setOver] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [isFs, setIsFs] = useState(false);
  const [toast, setToast] = useState('');
  const touchRef = useRef(null);
  const shellRef = useRef(null);

  const theme = THEMES[meta.theme] || THEMES.emerald;
  const flash = (m) => { setToast(m); setTimeout(() => setToast((c) => (c === m ? '' : c)), 1800); };

  const saveMeta = useCallback((patch) => {
    setMeta((cur) => {
      const next = { ...cur, ...patch };
      try { localStorage.setItem('cml_meta_v2', JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const toggleFs = useCallback(() => {
    setIsFs((prev) => {
      const next = !prev;
      try {
        const el = shellRef.current;
        if (next && el && !document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
        else if (!next && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = isFs ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isFs]);

  useEffect(() => {
    const onEsc = (e) => { if (e.code === 'Escape') setIsFs(false); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  useEffect(() => {
    setGrid(makeGrid(size)); setPrev(null); setScore(0);
    setBest(Number(localStorage.getItem(bestKey) || 0));
    setTimeLeft(60); setOver(false); setEnergy(40); setStreak(0);
  }, [mode, size, bestKey]);

  useEffect(() => {
    if (mode !== 'blitz' || over) return;
    if (timeLeft <= 0) { setOver(true); return; }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [mode, timeLeft, over]);

  const move = useCallback((dir) => {
    if (over) return;
    const res = stepMove(grid, dir, size);
    if (!res.changed) return;
    setPrev({ grid, score });
    const bonusMult = streak >= 4 ? 1.5 : 1;
    const ns = score + Math.round(res.gain * bonusMult);
    setGrid(res.grid);
    setScore(ns);
    if (res.merges > 0) {
      setStreak((s) => s + res.merges);
      setEnergy((e) => Math.min(100, e + res.merges * 9 + (res.top >= 128 ? 8 : 0)));
      sfxMerge(res.top || 4, soundOn);
      if (mode === 'blitz' && res.gain >= 8) setTimeLeft((t) => Math.min(90, t + 1));
    } else setStreak(0);
    if (ns > best) { setBest(ns); localStorage.setItem(bestKey, String(ns)); }
    const boardMax = Math.max(...res.grid.flat());
    if (boardMax > meta.maxTile || ns > meta.bestAny) saveMeta({ maxTile: Math.max(meta.maxTile, boardMax), bestAny: Math.max(meta.bestAny, ns) });
    if (!canMove(res.grid, size)) setOver(true);
  }, [grid, score, best, bestKey, mode, size, over, streak, soundOn, meta, saveMeta]);

  const useSkill = useCallback((kind) => {
    if (over) return;
    if (kind === 'smash' && energy >= 35) {
      const next = grid.map((row) => row.map((v) => (v <= 4 ? 0 : v)));
      if (JSON.stringify(next) === JSON.stringify(grid)) { flash('No 2s or 4s to clear!'); return; }
      setPrev({ grid, score }); setGrid(next); setEnergy((e) => e - 35);
      saveMeta({ skillsUsed: meta.skillsUsed + 1 }); sfxSkill(soundOn); flash('Smashed all 2s & 4s!');
    } else if (kind === 'shuffle' && energy >= 45) {
      const vals = grid.flat().filter((v) => v > 0);
      for (let i = vals.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [vals[i], vals[j]] = [vals[j], vals[i]]; }
      let idx = 0;
      const next = grid.map((row) => row.map((v) => (v > 0 ? vals[idx++] : 0)));
      setPrev({ grid, score }); setGrid(next); setEnergy((e) => e - 45);
      saveMeta({ skillsUsed: meta.skillsUsed + 1 }); sfxSkill(soundOn); flash('Board reshuffled!');
    } else if (kind === 'double' && energy >= 80) {
      const maxV = Math.max(...grid.flat());
      if (maxV === 0) return;
      let done = false;
      const next = grid.map((row) => row.map((v) => { if (!done && v === maxV) { done = true; return v * 2; } return v; }));
      setPrev({ grid, score }); setGrid(next); setEnergy((e) => e - 80); setScore((s) => s + maxV * 2);
      saveMeta({ maxTile: Math.max(meta.maxTile, maxV * 2), skillsUsed: meta.skillsUsed + 1 });
      sfxSkill(soundOn); flash(`Doubled ${maxV} → ${maxV * 2}!`);
    }
  }, [over, energy, grid, score, meta, saveMeta, soundOn]);

  const restart = useCallback(() => {
    setGrid(makeGrid(size)); setPrev(null); setScore(0); setTimeLeft(60); setOver(false); setEnergy(40); setStreak(0);
  }, [size]);

  useEffect(() => {
    const onK = (e) => {
      if (e.code === 'KeyF') toggleFs();
      const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
      if (m[e.code]) { e.preventDefault(); move(m[e.code]); }
      else if (e.code === 'KeyA') useSkill('smash');
      else if (e.code === 'KeyS') useSkill('shuffle');
      else if (e.code === 'KeyD') useSkill('double');
      else if (e.code === 'KeyW') { e.preventDefault(); if (prev) { setGrid(prev.grid); setScore(prev.score); setPrev(null); } }
      else if (e.code === 'KeyR') restart();
    };
    window.addEventListener('keydown', onK, { passive: false });
    return () => window.removeEventListener('keydown', onK);
  }, [move, prev, toggleFs, useSkill, restart]);

  const unlockedCount = MILESTONES.filter((m) => m.check(meta)).length;

  return (
    <div ref={shellRef} className={isFs ? 'fixed inset-0 z-50 bg-lab flex flex-col p-3 sm:p-4 gap-3 items-center justify-center overflow-y-auto' : 'mx-auto max-w-5xl px-4 py-6 space-y-4'}>
      <div className="w-full flex flex-wrap justify-between items-center gap-3">
        <div className="flex gap-1.5 rounded-xl border border-rim bg-panel p-1">
          {[['classic', '4×4'], ['master', '5×5'], ['blitz', '60s Blitz']].map(([id, lbl]) => (
            <button key={id} type="button" onClick={() => setParams({ mode: id })} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === id ? 'bg-mint/20 text-emerald-200 border border-mint/40' : 'text-slate-400'}`}>{lbl}</button>
          ))}
        </div>
        <div className="flex gap-2 text-xs font-bold items-center flex-wrap">
          {mode === 'blitz' && <span className="inline-flex items-center gap-1 rounded-lg bg-amber-950/60 border border-amber-400/40 px-2.5 py-1.5 text-amber-200"><Clock className="w-3.5 h-3.5" /> {timeLeft}s</span>}
          {streak >= 4 && <span className="rounded-lg bg-amber-500/20 border border-amber-400 px-2.5 py-1.5 text-amber-200">🔥 {streak}× Streak</span>}
          <span className="rounded-lg bg-panel border border-rim px-3 py-1.5 text-white">Score {score.toLocaleString()}</span>
          <span className="rounded-lg bg-emerald-950/60 border border-mint/40 px-3 py-1.5 text-emerald-300">Best {best.toLocaleString()}</span>
          <button type="button" onClick={toggleFs} className="rounded-lg border border-rim bg-panel p-2 text-emerald-200" aria-label="Fullscreen">{isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}</button>
          <button type="button" onClick={() => setSoundOn((v) => !v)} className="rounded-lg border border-rim bg-panel p-2 text-emerald-200" aria-label="Sound">{soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}</button>
        </div>
      </div>

      {toast && <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full border border-emerald-400/60 bg-lab/95 px-5 py-2 text-xs font-bold text-emerald-100 shadow-2xl">{toast}</div>}

      <div className="w-full flex flex-col lg:flex-row items-center lg:items-stretch justify-center gap-4">
        <div
          className={`relative aspect-square rounded-3xl border-2 ${theme.ring} bg-panel p-3 grid gap-2 select-none touch-none ${isFs ? 'w-[min(74vh,86vw)]' : 'w-full max-w-[480px]'}`}
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          onTouchStart={(e) => { touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={(e) => {
            if (!touchRef.current) return;
            const dx = e.changedTouches[0].clientX - touchRef.current.x;
            const dy = e.changedTouches[0].clientY - touchRef.current.y;
            touchRef.current = null;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
            move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
          }}
        >
          {grid.flat().map((v, i) => (
            <div
              key={i}
              className={`rounded-xl border flex items-center justify-center cm-title font-extrabold transition-all duration-150 ${size === 5 ? 'text-xl sm:text-2xl' : v >= 1024 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'} ${v >= 2048 ? `bg-gradient-to-br ${theme.high} text-lab border-white` : (STYLES[v] || STYLES[2048])}`}
            >
              {v > 0 ? v : ''}
            </div>
          ))}
          {over && (
            <div className="absolute inset-0 rounded-[22px] bg-lab/85 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-center p-6">
              <Trophy className="w-12 h-12 text-goldt" />
              <div className="cm-title text-2xl font-bold cm-grad">{mode === 'blitz' ? "Time's Up!" : 'No Moves Left'} — {score.toLocaleString()}</div>
              <button type="button" onClick={restart} className="cm-btn text-sm"><RotateCcw className="w-4 h-4" /> Play Again</button>
            </div>
          )}
        </div>

        {/* Advanced Skill & Theme Side Rail */}
        <aside className="rounded-2xl border border-rim bg-panel p-4 w-full lg:w-64 shrink-0 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-[11px] font-bold text-emerald-300 mb-1">
                <span className="inline-flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Merge Energy</span>
                <span>{energy}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-lab border border-rim overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all" style={{ width: `${energy}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
              <button type="button" disabled={energy < 35} onClick={() => useSkill('smash')} className="rounded-xl border border-rim bg-lab/80 hover:border-emerald-400 disabled:opacity-40 p-2.5 text-left transition">
                <div className="flex justify-between text-[10px] font-bold"><span className="text-emerald-300 font-mono">[A]</span><span className="text-amber-300">35%</span></div>
                <div className="text-xs font-bold text-white flex items-center gap-1 mt-0.5"><Hammer className="w-3.5 h-3.5" /> Smash 2s &amp; 4s</div>
              </button>
              <button type="button" disabled={energy < 45} onClick={() => useSkill('shuffle')} className="rounded-xl border border-rim bg-lab/80 hover:border-cyan-400 disabled:opacity-40 p-2.5 text-left transition">
                <div className="flex justify-between text-[10px] font-bold"><span className="text-cyan-300 font-mono">[S]</span><span className="text-amber-300">45%</span></div>
                <div className="text-xs font-bold text-white flex items-center gap-1 mt-0.5"><Shuffle className="w-3.5 h-3.5" /> Shuffle Board</div>
              </button>
              <button type="button" disabled={energy < 80} onClick={() => useSkill('double')} className="rounded-xl border border-rim bg-lab/80 hover:border-amber-400 disabled:opacity-40 p-2.5 text-left transition">
                <div className="flex justify-between text-[10px] font-bold"><span className="text-amber-300 font-mono">[D]</span><span className="text-amber-300">80%</span></div>
                <div className="text-xs font-bold text-white flex items-center gap-1 mt-0.5"><Zap className="w-3.5 h-3.5" /> Double Max Tile</div>
              </button>
            </div>

            <div className="flex gap-2">
              <button type="button" disabled={!prev} onClick={() => { setGrid(prev.grid); setScore(prev.score); setPrev(null); }} className="cm-ghost text-xs py-2 px-3 disabled:opacity-40 flex-1"><Undo2 className="w-3.5 h-3.5" /> Undo [W]</button>
              <button type="button" onClick={restart} className="cm-btn text-xs py-2 px-3 flex-1"><RotateCcw className="w-3.5 h-3.5" /> Reset [R]</button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-rim/60">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Board Theme</div>
              <div className="grid grid-cols-4 gap-1.5">
                {Object.entries(THEMES).map(([id, th]) => (
                  <button key={id} type="button" title={th.name} onClick={() => saveMeta({ theme: id })} className={`h-7 rounded-lg border-2 transition ${meta.theme === id ? 'border-white scale-105' : 'border-transparent opacity-70'}`} style={{ backgroundColor: th.accent }} />
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-rim/60 pt-2.5 space-y-1.5">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase text-slate-400">
              <span className="inline-flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-300" /> Milestones</span>
              <span className="text-emerald-300">{unlockedCount}/{MILESTONES.length}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {MILESTONES.map((m) => (
                <span key={m.id} className={`rounded-md px-2 py-0.5 text-[9px] font-bold border ${m.check(meta) ? 'border-amber-400/50 bg-amber-500/15 text-amber-200' : 'border-rim bg-lab text-slate-500'}`}>
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
