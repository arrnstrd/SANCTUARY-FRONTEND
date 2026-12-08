import { Link } from 'react-router-dom';
import { Image as ImageIcon } from 'lucide-react';
import AppShell from '../../../shared-components/AppShell/AppShell.jsx';

/**
 * VIEW LAYER: Media Feature (`/media`) — Phase 1 Placeholder
 * Pure presentational component ready for full 3-column photo scrapbook MVVM.
 */

export default function MediaView() {
  return (
    <AppShell>
      <header className="px-4 py-4 border-b border-zinc-200 bg-white flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-zinc-950">Media</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            3-column private photo scrapbook
          </p>
        </div>
        <span className="text-[11px] text-zinc-500 border border-zinc-200 rounded-full px-2.5 py-0.5">
          Next up
        </span>
      </header>

      <section className="px-6 py-16 text-center bg-white">
        <ImageIcon
          className="w-5 h-5 text-green-500 mx-auto mb-3"
          strokeWidth={1.8}
        />
        <h2 className="text-sm font-semibold text-zinc-950">
          Media gallery module ready to build
        </h2>
        <p className="mt-1.5 max-w-sm mx-auto text-xs text-zinc-500 leading-relaxed">
          Photos attached in your Stream are already saved locally and can be
          filtered under the Media tab on your main timeline.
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
