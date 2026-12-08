# Frontend Specification: `sanctuary-fe`

## 1. Scope & Current Phase Rules
* **Active Phase:** Phase 1 — Real-Use Frontend MVP.
* **Backend Isolation:** `sanctuary-be` is unbuilt. Make **zero** `fetch` or `axios` network calls in this phase.
* **Data Persistence:** Sync all state to browser `localStorage` (`sanctuary_entries`, `sanctuary_profile`) strictly inside ViewModel hooks so swapping to Laravel API endpoints in Phase 2 requires zero `View` changes.
* **Zero Sample/Dummy Data:** Do NOT generate mock journal entries. Render welcoming empty states when `localStorage` is empty so real thoughts can be logged immediately from Day 1.
* **UI Reference:** Strictly follow `design.md` for all styling, colors, layout proportions, and anti-container rules.

---

## 2. Tech Stack
* **Core:** React (Vite, JavaScript `.jsx` / `.js`)
* **Routing:** `react-router-dom` v6+ (`React.lazy` and `Suspense`)
* **Styling & Icons:** Tailwind CSS + `lucide-react`

---

## 3. Feature-Based MVVM Architecture

### Directory Structure
* `src/features/stream/` — Home X-style profile, composer & timeline (`/`) containing `model/stream.model.js`, `viewmodel/useStreamViewModel.js`, `view/StreamView.jsx`
* `src/features/media/` — 3-column private photo scrapbook (`/media`) containing `model/media.model.js`, `viewmodel/useMediaViewModel.js`, `view/MediaView.jsx`
* `src/features/chapters/` — Long-form Library reflections (`/chapters`) containing `model/chapters.model.js`, `viewmodel/useChaptersViewModel.js`, `view/ChaptersView.jsx`
* `src/features/pulse/` — Expanded heatmap, mood trends & Wrapped (`/pulse`) containing `model/pulse.model.js`, `viewmodel/usePulseViewModel.js`, `view/PulseView.jsx`
* `src/shared-components/AppShell/AppShell.jsx` — 3-column desktop layout shell
* `src/shared-components/EntryCard/EntryCard.jsx` — Unboxed timeline row + self-reply thread
* `src/shared-components/EntryDrawer/EntryDrawer.jsx` — ~30% width right-side detail drawer
* `src/shared-components/MoodHeatmap/MoodHeatmap.jsx` — GitHub-style mood activity grid
* `src/routes/index.jsx` — Central lazy-loaded route registry
* `src/docs/ROUTES.md` — Route documentation table

### Strict Layer Boundaries
1. **Model (`[feature].model.js`):** Pure JavaScript. Default object schemas, mood enums/constants, color token maps, and validation rules only. **Zero React imports, zero hooks, zero side effects.**
2. **ViewModel (`use[Feature]ViewModel.js`):** Custom React hook. Owns all `useState`, `useEffect`, `localStorage` read/write operations, filtering, form handlers, and derived state (such as computing heatmap grids). Returns only what the View needs.
3. **View (`[Feature]View.jsx`):** Pure presentational functional component (JSX + Tailwind classes). Calls its ViewModel hook at the top and renders. **Zero `useState`, zero `useEffect`, zero direct `localStorage` or `fetch` calls.**
4. **Shared Components (`src/shared-components/`):** Presentational only. Must accept props only, with zero direct `localStorage` or API calls.

---

## 4. `localStorage` Data Schemas

### `sanctuary_profile` Object Keys
* `displayName` (string, default: `"My Sanctuary"`)
* `handle` (string, default: `"@journal"`)
* `bio` (string, default: `"Current era: building, reflecting, taking things one day at a time."`)
* `avatarUrl` (string, default: `""`)
* `bannerUrl` (string, default: `""`)
* `pinnedEntryId` (string | null, default: `null`)

### `sanctuary_entries` Array Item Keys
* `id` (string — unique ID or timestamp)
* `body` (string — thought dump content)
* `mood` (string — `"locked_in"` | `"proud"` | `"calm"` | `"overwhelmed"` | `"heavy"`)
* `chapter` (string | null — optional Library chapter tag)
* `mediaUrl` (string — optional base64/local image URL)
* `isPinned` (boolean — default: `false`)
* `createdAt` (string — ISO 8601 timestamp)
* `replies` (array of objects: `{ id, body, createdAt }`)

---

## 5. Feature Requirements
* **Stream (`/`):** X-style profile header (cover banner, avatar, inline editable display name & Current Era bio, pinned entry banner), inline Quick Thought Composer (borderless textarea, mood pill selector, local image attachment preview), profile filter tabs (`Stream | Media | Chapters | Pinned`), and chronological feed supporting **self-reply threads**.
* **Media (`/media`):** Clean 3-column square photo grid displaying all entries that contain attached images.
* **Chapters (`/chapters`):** Distraction-free reading and writing view for longer reflections grouped by life era or topic.
* **Pulse (`/pulse`):** Expanded GitHub-style mood heatmap, monthly mood breakdown, and Phase 2 placeholders for AI Monthly Reflections and Year Wrapped.