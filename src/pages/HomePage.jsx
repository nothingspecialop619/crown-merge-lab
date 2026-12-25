import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Grid3x3, Zap, Maximize2, ArrowRight, Trophy } from 'lucide-react';

export function HomePage() {
  const modes = [
    { id: 'classic', title: 'Classic 4×4', desc: 'The timeless merge challenge. Combine matching gems to forge the 2048 Crown tile.', icon: Grid3x3, badge: 'POPULAR' },
    { id: 'master', title: 'Master 5×5', desc: 'Bigger strategic laboratory grid built for chasing 4096, 8192, and mammoth combos.', icon: Maximize2, badge: 'DEEP' },
    { id: 'blitz', title: '60s Blitz Rush', desc: 'High-adrenaline timed mode! Every big merge adds bonus seconds to keep the chain alive.', icon: Zap, badge: 'ARCADE' },
  ];

  return (
    <div className="space-y-16 pb-8">
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-24 text-center space-y-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-mint/40 bg-mint/10 px-4 py-1.5 text-xs font-semibold text-emerald-200">
          <Trophy className="w-3.5 h-3.5 text-goldt" /> 3 Puzzle Modes • Undo • Instant Free Play
        </span>
        <h1 className="cm-title text-4xl sm:text-6xl font-extrabold leading-[1.08] cm-grad">
          Merge Smart. Reach the Crown.
        </h1>
        <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-300 leading-relaxed">
          Sharpen your logic across <strong>Classic 4×4</strong>, <strong>Master 5×5</strong>, and <strong>60s Blitz</strong> — sleek glass tiles, swipe & keyboard controls, zero signup required.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/play?mode=classic" className="cm-btn px-8 py-3.5 text-base"><Play className="w-5 h-5 fill-current" /> Play Classic 4×4</Link>
          <Link to="/guide" className="cm-ghost px-6 py-3.5 text-base">Learn Corner Rule</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 grid md:grid-cols-3 gap-6">
        {modes.map((m) => {
          const Icon = m.icon;
          return (
            <Link key={m.id} to={`/play?mode=${m.id}`} className="group cm-card p-6 space-y-4 hover:-translate-y-1 hover:border-mint transition">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint/15 border border-mint/30 text-emerald-300"><Icon className="w-5 h-5" /></span>
                <span className="rounded-full bg-goldt/15 border border-goldt/40 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">{m.badge}</span>
              </div>
              <h2 className="cm-title text-xl font-bold text-white">{m.title}</h2>
              <p className="text-xs text-slate-400 leading-relaxed">{m.desc}</p>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">Launch Mode <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" /></div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
