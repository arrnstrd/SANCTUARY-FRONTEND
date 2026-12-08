import { Link } from 'react-router-dom';
import { Activity } from 'lucide-react';
import AppShell from '../../../shared-components/AppShell/AppShell.jsx';

/**
 * VIEW LAYER: Pulse Feature (`/pulse`) — Phase 1 Placeholder
 * Pure presentational component ready for expanded heatmap & mood trends MVVM.
 */

export default function PulseView() {
  return (
    <AppShell>
      <header className="px-4 py-4 border-b border-zinc-200 bg-white flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-zinc-950">Pulse</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Expanded mood heatmap, emotional patterns &amp; Year Wrapped
          </p>
        </div>
        <span className="text-[11px] text-zinc-500 border border-zinc-200 rounded-full px-2.5 py-0.5">
          Next up
        </span>
      </header>

      <section className="px-6 py-16 text-center bg-white">
        <Activity
          className="w-5 h-5 text-green-500 mx-auto mb-3"
          strokeWidth={1.8}
        />
        <h2 className="text-sm font-semibold text-zinc-950">
          Pulse analytics module ready to build
        </h2>
        <p className="mt-1.5 max-w-sm mx-auto text-xs text-zinc-500 leading-relaxed">
          Your live 16-week Mood Activity heatmap and Monthly Snapshot are
          already active in the Stream insights sidebar.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-medium text-zinc-950 hover:border-green-500 transition-colors"
        >
          Return to Stream
        </Link>
      </section>
    </AppShell>
  );
}
