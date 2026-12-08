/**
 * MODEL LAYER: Stream Feature
 * Pure JavaScript schemas, mood constants, Tailwind color token maps,
 * validation helpers, and pure data transforms.
 * Zero React imports, zero hooks, zero side effects.
 */

export const STORAGE_KEYS = {
  ENTRIES: 'sanctuary_entries',
  PROFILE: 'sanctuary_profile',
};

export const DEFAULT_PROFILE = {
  displayName: 'My Sanctuary',
  handle: '@journal',
  bio: 'Current era: building, reflecting, taking things one day at a time.',
  avatarUrl: '',
  bannerUrl: '',
  pinnedEntryId: null,
};

export const MOOD_KEYS = [
  'locked_in',
  'proud',
  'calm',
  'overwhelmed',
  'heavy',
];

export const DEFAULT_MOOD = 'calm';

export const MOOD_CONFIG = {
  locked_in: {
    id: 'locked_in',
    label: 'Locked In',
    pillClass: 'border-green-500 bg-green-50/70 text-zinc-950',
    heatmapClass: 'bg-green-500',
    dotClass: 'bg-green-500',
  },
  proud: {
    id: 'proud',
    label: 'Proud',
    pillClass: 'border-emerald-400 bg-emerald-50/60 text-zinc-900',
    heatmapClass: 'bg-emerald-400',
    dotClass: 'bg-emerald-400',
  },
  calm: {
    id: 'calm',
    label: 'Calm',
    pillClass: 'border-teal-400 bg-teal-50/50 text-zinc-800',
    heatmapClass: 'bg-teal-300',
    dotClass: 'bg-teal-300',
  },
  overwhelmed: {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    pillClass: 'border-zinc-400 bg-zinc-100 text-zinc-800',
    heatmapClass: 'bg-zinc-400',
    dotClass: 'bg-zinc-400',
  },
  heavy: {
    id: 'heavy',
    label: 'Heavy',
    pillClass: 'border-zinc-900 bg-zinc-900 text-white',
    heatmapClass: 'bg-zinc-800',
    dotClass: 'bg-zinc-800',
  },
};

export const INACTIVE_MOOD_PILL_CLASS =
  'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400 hover:text-zinc-900';

export const EMPTY_HEATMAP_CELL_CLASS =
  'bg-zinc-100 border border-zinc-200/60';

export const MOOD_LIST = MOOD_KEYS.map((key) => MOOD_CONFIG[key]);

export const STREAM_TABS = [
  { id: 'stream', label: 'Stream' },
  { id: 'media', label: 'Media' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'pinned', label: 'Pinned' },
];

export function getMoodMeta(moodKey) {
  return MOOD_CONFIG[moodKey] || MOOD_CONFIG[DEFAULT_MOOD];
}

export function generateId(prefix = 'entry') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeProfile(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROFILE };
  }
  return {
    displayName:
      typeof raw.displayName === 'string' && raw.displayName.trim()
        ? raw.displayName
        : DEFAULT_PROFILE.displayName,
    handle:
      typeof raw.handle === 'string' && raw.handle.trim()
        ? raw.handle
        : DEFAULT_PROFILE.handle,
    bio: typeof raw.bio === 'string' ? raw.bio : DEFAULT_PROFILE.bio,
    avatarUrl: typeof raw.avatarUrl === 'string' ? raw.avatarUrl : '',
    bannerUrl: typeof raw.bannerUrl === 'string' ? raw.bannerUrl : '',
    pinnedEntryId:
      typeof raw.pinnedEntryId === 'string' ? raw.pinnedEntryId : null,
  };
}

export function normalizeEntries(raw) {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item) => item && typeof item === 'object' && typeof item.id === 'string')
    .map((item) => ({
      id: item.id,
      body: typeof item.body === 'string' ? item.body : '',
      mood: MOOD_CONFIG[item.mood] ? item.mood : DEFAULT_MOOD,
      chapter:
        typeof item.chapter === 'string' && item.chapter.trim()
          ? item.chapter.trim()
          : null,
      mediaUrl: typeof item.mediaUrl === 'string' ? item.mediaUrl : '',
      isPinned: Boolean(item.isPinned),
      createdAt:
        typeof item.createdAt === 'string'
          ? item.createdAt
          : new Date().toISOString(),
      replies: Array.isArray(item.replies)
        ? item.replies
            .filter(
              (reply) =>
                reply &&
                typeof reply === 'object' &&
                typeof reply.id === 'string' &&
                typeof reply.body === 'string'
            )
            .map((reply) => ({
              id: reply.id,
              body: reply.body,
              createdAt:
                typeof reply.createdAt === 'string'
                  ? reply.createdAt
                  : new Date().toISOString(),
            }))
        : [],
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function validateEntryDraft({ body = '', mood = DEFAULT_MOOD, mediaUrl = '' }) {
  const trimmedBody = body.trim();
  const hasMedia = Boolean(mediaUrl && mediaUrl.trim());

  if (!trimmedBody && !hasMedia) {
    return {
      isValid: false,
      error: 'Write a thought or attach a photo before posting.',
    };
  }

  if (!MOOD_CONFIG[mood]) {
    return {
      isValid: false,
      error: 'Select a mood tag for this entry.',
    };
  }

  return { isValid: true, error: null };
}

export function validateReplyDraft(body = '') {
  if (!body.trim()) {
    return {
      isValid: false,
      error: 'Write a follow-up thought before adding a reply.',
    };
  }
  return { isValid: true, error: null };
}

export function validateProfilePatch({ displayName, handle, bio }) {
  const trimmedName = typeof displayName === 'string' ? displayName.trim() : '';
  if (!trimmedName) {
    return {
      isValid: false,
      error: 'Display name cannot be empty.',
      sanitized: null,
    };
  }

  let normalizedHandle = typeof handle === 'string' ? handle.trim() : DEFAULT_PROFILE.handle;
  if (!normalizedHandle) {
    normalizedHandle = DEFAULT_PROFILE.handle;
  } else if (!normalizedHandle.startsWith('@')) {
    normalizedHandle = `@${normalizedHandle.replace(/\s+/g, '')}`;
  }

  const normalizedBio = typeof bio === 'string' ? bio.trim() : '';

  return {
    isValid: true,
    error: null,
    sanitized: {
      displayName: trimmedName,
      handle: normalizedHandle,
      bio: normalizedBio,
    },
  };
}

export function createEntry({
  body = '',
  mood = DEFAULT_MOOD,
  chapter = null,
  mediaUrl = '',
}) {
  const cleanedChapter =
    typeof chapter === 'string' && chapter.trim()
      ? chapter.trim().replace(/^#/, '')
      : null;

  return {
    id: generateId('entry'),
    body: body.trim(),
    mood: MOOD_CONFIG[mood] ? mood : DEFAULT_MOOD,
    chapter: cleanedChapter,
    mediaUrl: mediaUrl || '',
    isPinned: false,
    createdAt: new Date().toISOString(),
    replies: [],
  };
}

export function createReply(body = '') {
  return {
    id: generateId('reply'),
    body: body.trim(),
    createdAt: new Date().toISOString(),
  };
}

export function filterEntriesByTab(entries, activeTab) {
  switch (activeTab) {
    case 'media':
      return entries.filter((entry) => Boolean(entry.mediaUrl));
    case 'chapters':
      return entries.filter((entry) => Boolean(entry.chapter));
    case 'pinned':
      return entries.filter((entry) => entry.isPinned);
    case 'stream':
    default:
      return entries;
  }
}

export function toLocalDateKey(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildHeatmapMatrix(entries, weeksCount = 16, referenceDate = new Date()) {
  const entriesByDay = new Map();
  for (const entry of entries) {
    const key = toLocalDateKey(entry.createdAt);
    if (!key) continue;
    if (!entriesByDay.has(key)) {
      entriesByDay.set(key, []);
    }
    entriesByDay.get(key).push(entry);
  }

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const todayKey = toLocalDateKey(today);

  // End the last column on Saturday of the current week so columns are uniform 7-day vertical stacks
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

  const totalDays = weeksCount * 7;
  const startDate = new Date(endOfWeek);
  startDate.setDate(endOfWeek.getDate() - (totalDays - 1));

  const weeks = [];
  const monthLabels = [];
  let lastMonthIndex = -1;

  for (let weekIdx = 0; weekIdx < weeksCount; weekIdx += 1) {
    const days = [];
    for (let dayIdx = 0; dayIdx < 7; dayIdx += 1) {
      const current = new Date(startDate);
      current.setDate(startDate.getDate() + weekIdx * 7 + dayIdx);
      const dateKey = toLocalDateKey(current);
      const isFuture = current.getTime() > today.getTime();
      const dayEntries = isFuture ? [] : entriesByDay.get(dateKey) || [];
      const latestMood = dayEntries.length > 0 ? dayEntries[0].mood : null;

      if (dayIdx === 0) {
        const currentMonth = current.getMonth();
        if (currentMonth !== lastMonthIndex) {
          monthLabels.push({
            weekIndex: weekIdx,
            label: current.toLocaleDateString('en-US', { month: 'short' }),
          });
          lastMonthIndex = currentMonth;
        }
      }

      days.push({
        dateKey,
        dateLabel: current.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        isToday: dateKey === todayKey,
        isFuture,
        count: dayEntries.length,
        mood: latestMood,
        heatmapClass: latestMood
          ? getMoodMeta(latestMood).heatmapClass
          : EMPTY_HEATMAP_CELL_CLASS,
      });
    }
    weeks.push(days);
  }

  return { weeks, monthLabels };
}

export function computeMonthlySnapshot(entries, referenceDate = new Date()) {
  const targetYear = referenceDate.getFullYear();
  const targetMonth = referenceDate.getMonth();
  const monthLabel = referenceDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const monthlyEntries = entries.filter((entry) => {
    const date = new Date(entry.createdAt);
    return date.getFullYear() === targetYear && date.getMonth() === targetMonth;
  });

  const activeDayKeys = new Set();
  const moodCounts = {};
  let replyCount = 0;

  for (const entry of monthlyEntries) {
    const key = toLocalDateKey(entry.createdAt);
    if (key) activeDayKeys.add(key);
    moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    replyCount += Array.isArray(entry.replies) ? entry.replies.length : 0;
  }

  const moodBreakdown = Object.entries(moodCounts)
    .map(([mood, count]) => ({
      mood,
      meta: getMoodMeta(mood),
      count,
      percentage:
        monthlyEntries.length > 0
          ? Math.round((count / monthlyEntries.length) * 100)
          : 0,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    monthLabel,
    entryCount: monthlyEntries.length,
    activeDaysCount: activeDayKeys.size,
    replyCount,
    dominantMood: moodBreakdown.length > 0 ? moodBreakdown[0] : null,
    moodBreakdown,
  };
}

export function formatRelativeTime(isoString, now = new Date()) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatFullDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateHeading(dateKey) {
  if (!dateKey) return '';
  const [year, month, day] = dateKey.split('-').map(Number);
  if (!year || !month || !day) return dateKey;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}
