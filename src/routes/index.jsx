import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

/**
 * CENTRAL ROUTE REGISTRY (`react-router-dom` v6+)
 * Lazy-loaded feature Views with clean unboxed Suspense fallback.
 */

const StreamView = lazy(() => import('../features/stream/view/StreamView.jsx'));
const MediaView = lazy(() => import('../features/media/view/MediaView.jsx'));
const ChaptersView = lazy(() =>
  import('../features/chapters/view/ChaptersView.jsx')
);
const PulseView = lazy(() => import('../features/pulse/view/PulseView.jsx'));

function RouteFallback() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
        <span>Loading sanctuary...</span>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<StreamView />} />
        <Route path="/media" element={<MediaView />} />
        <Route path="/chapters" element={<ChaptersView />} />
        <Route path="/pulse" element={<PulseView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
