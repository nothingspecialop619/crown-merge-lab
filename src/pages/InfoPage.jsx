import React from 'react';

export function InfoPage({ type }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="cm-card p-8 space-y-4 text-sm text-slate-300 leading-relaxed">
        {type === 'guide' && (
          <>
            <h1 className="cm-title text-3xl font-bold cm-grad">How to Beat 2048 Every Time (Corner Strategy)</h1>
            <p><strong>1. Lock Your Highest Tile in One Corner:</strong> Pick bottom-left or bottom-right and never move your highest tile away from that corner.</p>
            <p><strong>2. Build a Descending Snake Row:</strong> Keep tiles ordered (e.g. 512 → 256 → 128 → 64) along your main row so merges chain effortlessly.</p>
            <p><strong>3. Avoid the Opposite Direction:</strong> If your crown tile sits bottom-left, primarily press Down and Left — avoid Up unless completely forced.</p>
            <p><strong>4. Use Blitz Mode for Speed:</strong> In 60s Blitz, fast small merges buy +1s bonus time, rewarding rhythmic play.</p>
          </>
        )}
        {type === 'privacy' && (
          <>
            <h1 className="cm-title text-2xl font-bold cm-grad">Privacy Policy</h1>
            <p>Crown Merge Lab requires no account or login. High scores are saved strictly in your browser localStorage. Google AdSense may use cookies to serve relevant ads under Google&apos;s policies.</p>
          </>
        )}
        {type === 'terms' && (
          <>
            <h1 className="cm-title text-2xl font-bold cm-grad">Terms of Service</h1>
            <p>Crown Merge Lab is 100% free entertainment with zero real-money transactions or gambling.</p>
          </>
        )}
      </div>
    </div>
  );
}
