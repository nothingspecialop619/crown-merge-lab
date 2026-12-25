import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Undo2, Trophy, Clock, Maximize2, Minimize2 } from 'lucide-react';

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
  const out = [];
  let gain = 0;
  for (let i = 0; i < nz.length; i++) {
    if (i < nz.length - 1 && nz[i] === nz[i + 1]) {
      const m = nz[i] * 2;
      out.push(m); gain += m; i++;
    } else out.push(nz[i]);
  }
  while (out.length < row.length) out.push(0);
  return { row: out, gain };
}

function rotCW(g) { return g[0].map((_, c) => g.map((r) => r[c]).reverse()); }

function stepMove(grid, dir, size) {
  const turns = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let w = grid.map((r) => [...r]);
  for (let i = 0; i < turns; i++) w = rotCW(w);
  let gain = 0;
  const moved = w.map((row) => { const res = slideLeft(row); gain += res.gain; return res.row; });
  let out = moved;
  for (let i = 0; i < (4 - turns) % 4; i++) out = rotCW(out);
  const changed = JSON.stringify(out) !== JSON.stringify(grid);
  return { grid: changed ? addTile(out, size) : grid, gain, changed };
}

function canMove(g, size) {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (g[r][c] === 0) return true;
      if (c < size - 1 && g[r][c] === g[r][c + 1]) return true;
      if (r < size - 1 && g[r][c] === g[r + 1][c]) return true;
    }
  }
  return false;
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
  const [timeLeft, setTimeLeft] = useState(60);
  const [over, setOver] = useState(false);
  const [isFs, setIsFs] = useState(false);
  const touchRef = useRef(null);
  const shellRef = useRef(null);

  const toggleFs = useCallback(() => {
    try {
      const el = shellRef.current;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (el && el.requestFullscreen) el.requestFullscreen().catch(() => {});
    } catch {}
  }, []);

  useEffect(() => {
    const fn = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', fn);
    return () => document.removeEventListener('fullscreenchange', fn);
  }, []);

  useEffect(() => {
    setGrid(makeGrid(size));
    setPrev(null);
    setScore(0);
    setBest(Number(localStorage.getItem(bestKey) || 0));
    setTimeLeft(60);
    setOver(false);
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
    const ns = score + res.gain;
    setGrid(res.grid);
    setScore(ns);
    if (mode === 'blitz' && res.gain >= 8) setTimeLeft((t) => Math.min(90, t + 1));
    if (ns > best) { setBest(ns); localStorage.setItem(bestKey, String(ns)); }
    if (!canMove(res.grid, size)) setOver(true);
  }, [grid, score, best, bestKey, mode, size, over]);

  useEffect(() => {
    const onK = (e) => {
      if (e.code === 'KeyF') toggleFs();
      const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
      if (m[e.code]) { e.preventDefault(); move(m[e.code]); }
      else if (e.code === 'KeyW') { e.preventDefault(); if (prev) { setGrid(prev.grid); setScore(prev.score); setPrev(null); } }
      else if (e.code === 'KeyR') { restart(); }
    };
    window.addEventListener('keydown', onK, { passive: false });
    return () => window.removeEventListener('keydown', onK);
  }, [move, prev, toggleFs]);

  const restart = () => { setGrid(makeGrid(size)); setPrev(null); setScore(0); setTimeLeft(60); setOver(false); };

  return (
    <div
      ref={shellRef}
      className={
        isFs
          ? 'fixed inset-0 z-50 bg-lab flex flex-col p-4 gap-4 items-center justify-center overflow-hidden'
          : 'mx-auto max-w-4xl px-4 py-8 space-y-5'
      }
    >
      <div className="w-full flex flex-wrap justify-between items-center gap-3">
        <div className="flex gap-1.5 rounded-xl border border-rim bg-panel p-1">
          {[['classic', '4×4'], ['master', '5×5'], ['blitz', '60s Blitz']].map(([id, lbl]) => (
            <button key={id} type="button" onClick={() => setParams({ mode: id })} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mode === id ? 'bg-mint/20 text-emerald-200 border border-mint/40' : 'text-slate-400'}`}>{lbl}</button>
          ))}
        </div>
        <div className="flex gap-2 text-xs font-bold items-center">
          {mode === 'blitz' && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-950/60 border border-amber-400/40 px-2.5 py-1.5 text-amber-200"><Clock className="w-3.5 h-3.5" /> {timeLeft}s</span>
          )}
          <span className="rounded-lg bg-panel border border-rim px-3 py-1.5 text-white">Score {score}</span>
          <span className="rounded-lg bg-emerald-950/60 border border-mint/40 px-3 py-1.5 text-emerald-300">Best {best}</span>
          <button type="button" onClick={toggleFs} className="rounded-lg border border-rim bg-panel p-2 text-emerald-200" aria-label="Fullscreen">
            {isFs ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="w-full flex flex-col md:flex-row items-center md:items-stretch justify-center gap-5">
        <div
          className={`relative aspect-square rounded-3xl border-2 border-rim bg-panel p-3 grid gap-2 select-none touch-none ${isFs ? 'w-[min(78vh,85vw)]' : 'w-full max-w-[460px]'}`}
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
            <div key={i} className={`rounded-xl border flex items-center justify-center cm-title font-extrabold transition-all ${size === 5 ? 'text-xl sm:text-2xl' : v >= 1024 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'} ${STYLES[v] || STYLES[2048]}`}>
              {v > 0 ? v : ''}
            </div>
          ))}
          {over && (
            <div className="absolute inset-0 rounded-[22px] bg-lab/85 backdrop-blur-sm flex flex-col items-center justify-center gap-4 text-center p-6">
              <Trophy className="w-12 h-12 text-goldt" />
              <div className="cm-title text-2xl font-bold cm-grad">{mode === 'blitz' ? "Time's Up!" : 'No Moves Left'} — {score}</div>
              <button type="button" onClick={restart} className="cm-btn text-sm"><RotateCcw className="w-4 h-4" /> Play Again</button>
            </div>
          )}
        </div>

        {/* Side Controls Panel */}
        <aside className="rounded-2xl border border-rim bg-panel p-4 w-full md:w-48 shrink-0 flex flex-row md:flex-col justify-between gap-3">
          <div className="flex flex-row md:flex-col gap-2 w-full">
            <button type="button" disabled={!prev} onClick={() => { setGrid(prev.grid); setScore(prev.score); setPrev(null); }} className="cm-ghost text-xs py-2.5 px-4 disabled:opacity-40 flex-1 md:flex-none"><Undo2 className="w-3.5 h-3.5" /> Undo [W]</button>
            <button type="button" onClick={restart} className="cm-btn text-xs py-2.5 px-4 flex-1 md:flex-none"><RotateCcw className="w-3.5 h-3.5" /> Restart [R]</button>
          </div>
          <div className="hidden md:block border-t border-rim/60 pt-3 space-y-1 text-[11px] text-slate-400">
            <div className="font-bold uppercase tracking-wider text-emerald-300">Controls</div>
            <div><strong className="text-white">← ↑ → ↓</strong> Slide Tiles</div>
            <div><strong className="text-white">W</strong> Undo • <strong className="text-white">R</strong> Restart</div>
            <div><strong className="text-white">F</strong> Fullscreen</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
