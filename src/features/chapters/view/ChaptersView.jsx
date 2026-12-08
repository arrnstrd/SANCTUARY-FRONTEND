import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import AppShell from '../../../shared-components/AppShell/AppShell.jsx';

/**
 * VIEW LAYER: Chapters Feature (`/chapters`) — Phase 1 Placeholder
 * Pure presentational component ready for long-form Library reflections MVVM.
 */

export default function ChaptersView() {
  return (
    <AppShell>
      <header className="px-4 py-4 border-b border-zinc-200 bg-white flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-zinc-950">Chapters</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Long-form Library reflections grouped by era or topic
          </p>
        </div>
        <span className="text-[11px] text-zinc-500 border border-zinc-200 rounded-full px-2.5 py-0.5">
          Next up
        </span>
      </header>

      <section className="px-6 py-16 text-center bg-white">
        <BookOpen
          className="w-5 h-5 text-green-500 mx-auto mb-3"
          strokeWidth={1.8}
        />
        <h2 className="text-sm font-semibold text-zinc-950">
          Chapters library module ready to build
        </h2>
        <p className="mt-1.5 max-w-sm mx-auto text-xs text-zinc-500 leading-relaxed">
          You can already tag thoughts with a #chapter in your Stream composer
          and filter them under the Chapters tab.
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
