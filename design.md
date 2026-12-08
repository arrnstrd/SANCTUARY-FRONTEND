# Design System & UI Architecture: `sanctuary-fe`

## 1. Visual Direction: "Unboxed" X (Twitter) + GitHub Hybrid
A flat, razor-sharp, high-contrast interface combining **X (Twitter)’s clean desktop timeline** with **GitHub’s activity heatmap**, accented by **fresh neon-lime green** against a pure white and black monochrome base.

### Core Anti-Clutter Rules (CRITICAL)
1. **Strictly No Boxed Containers:** Do NOT wrap feed entries, profile blocks, composers, or sidebar widgets inside floating cards, rounded boxes, gray background panels, or drop shadows (`bg-gray-50`, `bg-zinc-100`, `rounded-xl`, `shadow-sm`, `shadow-md` are **forbidden** on layout containers and timeline items).
2. **Hairline Borders Only:** Divide columns and chronological entries strictly using crisp `1px` hairline borders (`border-x border-zinc-200`, `border-b border-zinc-200`) on a pure `#FFFFFF` canvas.
3. **Zero Nested Modals:** Never open pop-up dialog modals over the screen. Use inline editing for profile fields and a **compact right-side sliding drawer** for inspecting entries.

---

## 2. Color Palette & Tailwind Tokens

| Role | Hex | Tailwind Class | Usage Rules |
| :--- | :--- | :--- | :--- |
| **Primary Canvas** | `#FFFFFF` | `bg-white` | Main page background, timeline rows, drawer surface. |
| **Row Hover Tint** | `#FAFAFA` | `hover:bg-zinc-50` | Subtle full-bleed hover highlight on clickable feed rows. |
| **Primary Ink** | `#09090B` | `text-zinc-950` | Headings, display name, primary journal body text. |
| **Secondary Ink** | `#71717A` | `text-zinc-500` | Timestamps, handles, tab labels, metadata. |
| **Hairline Divider** | `#E4E4E7` | `border-zinc-200` | All vertical column borders and horizontal post dividers. |
| **Primary Action** | `#09090B` | `bg-zinc-950 text-white` | Primary pill buttons (`Post`, `Save`), transitioning cleanly with green accents. |
| **Neon-Lime Accent** | `#22C55E` / `#4ADE80` | `emerald-500` / `green-400` | **Used sparingly for surgical contrast:** active nav dot/indicator, active tab underline (`border-b-2 border-green-500`), focus underlines, active mood pills, and GitHub heatmap cells. |

### Mood Pill Color Mapping (Subtle Hairline Pills — No Heavy Fills)
* **`locked_in` (Locked In):** `border-green-500 bg-green-50/70 text-zinc-950` (Heatmap cell: `bg-green-500`)
* **`proud` (Proud / Win):** `border-emerald-400 bg-emerald-50/60 text-zinc-900` (Heatmap cell: `bg-emerald-400`)
* **`calm` (Calm / Chill):** `border-teal-400 bg-teal-50/50 text-zinc-800` (Heatmap cell: `bg-teal-300`)
* **`overwhelmed` (Overwhelmed):** `border-zinc-400 bg-zinc-100 text-zinc-800` (Heatmap cell: `bg-zinc-400`)
* **`heavy` (Heavy / Low):** `border-zinc-900 bg-zinc-900 text-white` (Heatmap cell: `bg-zinc-800`)
* **Inactive / Empty Heatmap Day:** `bg-zinc-100 border border-zinc-200/60` (soft, non-punitive neutral square)

---

## 3. Desktop 3-Column Layout Structure
* **Left Navigation Column (`~220px`, `bg-white`):** Minimal vertical links (`Stream`, `Media`, `Chapters`, `Pulse`) with a neon-green active dot indicator, plus a pill-shaped `+ New Dump` primary action button.
* **Center Timeline Column (`600px`, `bg-white border-x border-zinc-200`):**
  1. **Cover Banner & Avatar Header** (`border-b border-zinc-200`)
  2. **Pinned Entry Banner** (subtle hairline row if an entry is pinned)
  3. **Quick Thought Composer** (`border-b border-zinc-200`)
  4. **Profile Filter Tabs** (`Stream | Media | Chapters | Pinned` with `border-b-2 border-green-500` on active tab)
  5. **Chronological Entry Feed** (each row separated by `border-b border-zinc-200`)
* **Right Insights Column (`~320px`, `bg-white`):**
  1. **GitHub-Style Mood Heatmap Grid** (`border-b border-zinc-200`)
  2. **Monthly Snapshot Stats** (`border-b border-zinc-200`)
  3. **AI Monthly Reflection Preview** (Phase 2 placeholder)

---

## 4. Component Interaction Rules
* **X-Style Profile Header (`ProfileHeader`):** Cover banner (`h-36 w-full bg-zinc-100 border-b border-zinc-200`), overlapping circular avatar (`w-20 h-20 rounded-full border-4 border-white -mt-10`), and inline underline inputs (`border-b border-green-500`) when editing name or bio—no popup modal.
* **Quick Thought Composer (`ThoughtComposer`):** Borderless auto-growing textarea (`border-0 focus:ring-0 resize-none`) separated from the feed by `border-b border-zinc-200`. Compact mood pills on the left, image attach icon + `Post` pill button (`bg-zinc-950 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors`) on the right.
* **Feed Entry Row & Self-Threads (`EntryCard`):** Full-width row (`px-4 py-3.5 border-b border-zinc-200 hover:bg-zinc-50/70 cursor-pointer`). Self-replies connect via a `2px` vertical hairline (`bg-zinc-200` or `bg-green-400`). Private action icons only (`Reply`, `Pin`, `Delete`)—zero public counters.
* **Right-Side Sliding Drawer (`EntryDrawer`):** Fixed right panel (`fixed top-0 right-0 h-screen w-full sm:w-[30vw] min-w-[340px] max-w-[460px] bg-white border-l border-zinc-200 z-40`) that slides open when clicking any entry card or active heatmap square without blurring or dimming the main feed.