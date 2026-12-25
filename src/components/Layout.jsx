import React, { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Play } from 'lucide-react';
import { GoogleSaveButton } from './GoogleSaveButton';

export function Layout({ children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-rim bg-lab/88 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Crown Merge Lab" className="h-9 w-9" />
            <div className="leading-none">
              <div className="cm-title text-base font-extrabold tracking-wide cm-grad">CROWN MERGE LAB</div>
              <div className="text-[10px] tracking-[0.2em] text-slate-400 uppercase mt-0.5">Brain Puzzle Suite</div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" className={({ isActive }) => `px-3.5 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-mint/15 text-emerald-200 border border-mint/35' : 'text-slate-300 hover:text-white'}`}>Home</NavLink>
            <NavLink to="/guide" className={({ isActive }) => `px-3.5 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-mint/15 text-emerald-200 border border-mint/35' : 'text-slate-300 hover:text-white'}`}>Strategy Guide</NavLink>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <GoogleSaveButton />
            <Link to="/play" className="cm-btn py-2 px-4 text-xs sm:text-sm"><Play className="w-3.5 h-3.5 fill-current" /> Play Free</Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-16 border-t border-rim bg-panel/60">
        <div className="mx-auto max-w-6xl px-4 py-10 grid sm:grid-cols-3 gap-8 text-xs text-slate-400">
          <div className="space-y-2">
            <div className="cm-title text-sm font-bold cm-grad">CROWN MERGE LAB</div>
            <p>Free multi-mode number merge puzzles — Classic 4×4, Master 5×5, and 60s Blitz. Zero login, zero downloads.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="font-semibold text-slate-200 uppercase text-[11px] mb-1">Modes</div>
            <Link to="/play?mode=classic" className="hover:text-emerald-300">Classic 4×4</Link>
            <Link to="/play?mode=master" className="hover:text-emerald-300">Master 5×5</Link>
            <Link to="/play?mode=blitz" className="hover:text-emerald-300">60s Blitz Rush</Link>
            <Link to="/guide" className="hover:text-emerald-300">Strategy Guide</Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="font-semibold text-slate-200 uppercase text-[11px] mb-1">More Free Games</div>
            <a href="https://asterion-zone.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300">Asterion Zone (Battle Royale) ↗</a>
            <a href="https://ember-realm.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300">Ember Realm (Fantasy RPG) ↗</a>
            <a href="https://dhan-kuber-rummy-live.vercel.app/games" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-300">Dhan Kuber 9-Game Hub ↗</a>
            <Link to="/privacy" className="hover:text-emerald-300 pt-1 border-t border-rim">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-emerald-300">Terms of Service</Link>
          </div>
        </div>
        <div className="border-t border-rim/60 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} Crown Merge Lab • Free Browser Puzzle • Supported by Google AdSense
        </div>
      </footer>
    </div>
  );
}
