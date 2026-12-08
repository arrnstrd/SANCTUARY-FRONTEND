import { NavLink } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Image as ImageIcon,
  Layers,
  Plus,
} from 'lucide-react';

/**
 * SHARED COMPONENT: AppShell
 * Pure presentational 3-column desktop layout shell (Unboxed X + GitHub UI).
 * Props-only: zero state, zero effects, zero storage or API calls.
 */

const NAV_ITEMS = [
  { to: '/', label: 'Stream', icon: Layers, end: true },
  { to: '/media', label: 'Media', icon: ImageIcon, end: false },
  { to: '/chapters', label: 'Chapters', icon: BookOpen, end: false },
  { to: '/pulse', label: 'Pulse', icon: Activity, end: false },
];

export default function AppShell({
  children,
  rightSidebar = null,
  onNewDump,
  profile = null,
}) {
  return (
    <div className="min-h-screen bg-white text-zinc-950">
      {/* Mobile Compact Header (< md) */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-zinc-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-sm font-semibold tracking-tight text-zinc-950">
            sanctuary
          </span>
        </div>
        <nav className="flex items-center gap-4">
          {NAV_ITEMS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `text-xs font-medium transition-colors ${
                  isActive
                    ? 'text-zinc-950 border-b-2 border-green-500 pb-0.5'
                    : 'text-zinc-500 hover:text-zinc-950'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Desktop 3-Column Unboxed Grid */}
      <div className="max-w-[1160px] mx-auto flex justify-center">
        {/* Left Navigation Column (~220px) */}
        <aside className="hidden md:flex flex-col justify-between w-[220px] shrink-0 sticky top-0 h-screen bg-white px-5 py-6">
          <div>
            {/* Brand Wordmark */}
            <div className="flex items-center gap-2 px-2 pb-6">
              <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
              <span className="text-[15px] font-semibold tracking-tight text-zinc-950">
                sanctuary
              </span>
            </div>

            {/* Minimal Vertical Links */}
            <nav aria-label="Primary navigation" className="space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `group flex items-center justify-between px-2.5 py-2 text-[15px] transition-colors ${
                      isActive
                        ? 'font-semibold text-zinc-950'
                        : 'font-normal text-zinc-500 hover:text-zinc-950'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`w-[18px] h-[18px] ${
                            isActive
                              ? 'text-zinc-950'
                              : 'text-zinc-400 group-hover:text-zinc-900'
                          }`}
                          strokeWidth={isActive ? 2.1 : 1.75}
                        />
                        <span>{label}</span>
                      </span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-green-500"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Primary Pill Action Button */}
            {typeof onNewDump === 'function' && (
              <div className="mt-6 px-1">
                <button
                  type="button"
                  onClick={onNewDump}
                  className="w-full flex items-center justify-center gap-1.5 rounded-full bg-zinc-950 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors py-2.5 px-4 text-sm font-medium cursor-pointer"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.2} />
                  <span>New Dump</span>
                </button>
              </div>
            )}
          </div>

          {/* Subtle Private Space Footer */}
          <div className="px-2 pt-4 border-t border-zinc-200">
            {profile && (
              <p className="text-xs font-medium text-zinc-950 truncate">
                {profile.displayName}
              </p>
            )}
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Private · Saved locally
            </p>
          </div>
        </aside>

        {/* Center Timeline Column (600px) */}
        <main className="w-full max-w-[600px] min-h-screen bg-white md:border-x border-zinc-200">
          {children}
        </main>

        {/* Right Insights Column (~320px) */}
        <aside className="hidden lg:block w-[320px] shrink-0 sticky top-0 h-screen overflow-y-auto bg-white">
          {rightSidebar}
        </aside>
      </div>
    </div>
  );
}
