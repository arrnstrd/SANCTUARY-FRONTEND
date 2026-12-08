import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MOOD,
  DEFAULT_PROFILE,
  INACTIVE_MOOD_PILL_CLASS,
  MOOD_LIST,
  STORAGE_KEYS,
  STREAM_TABS,
  buildHeatmapMatrix,
  computeMonthlySnapshot,
  createEntry,
  createReply,
  filterEntriesByTab,
  formatDateHeading,
  formatFullDateTime,
  formatRelativeTime,
  getMoodMeta,
  normalizeEntries,
  normalizeProfile,
  toLocalDateKey,
  validateEntryDraft,
  validateProfilePatch,
  validateReplyDraft,
} from '../model/stream.model.js';

/**
 * VIEWMODEL LAYER: Stream Feature
 * Owns all React state, effects, refs, localStorage persistence
 * (`sanctuary_entries`, `sanctuary_profile`), handlers, and derived state.
 * Zero network calls in Phase 1.
 */

function readStorageJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorageJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error:
        'Browser storage is full. Try removing an older photo attachment to save new changes.',
    };
  }
}

function readImageAsDataUrl(file, maxDimension = 1280) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        try {
          const longestSide = Math.max(img.width, img.height);
          if (longestSide <= maxDimension) {
            resolve(result);
            return;
          }
          const scale = maxDimension / longestSide;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function useStreamViewModel() {
  // Persisted core domain state (zero sample/dummy entries)
  const [profile, setProfile] = useState(() =>
    normalizeProfile(readStorageJson(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE))
  );
  const [entries, setEntries] = useState(() =>
    normalizeEntries(readStorageJson(STORAGE_KEYS.ENTRIES, []))
  );
  const [storageWarning, setStorageWarning] = useState(null);

  // Profile inline editing state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    displayName: profile.displayName,
    handle: profile.handle,
    bio: profile.bio,
  });
  const [profileError, setProfileError] = useState(null);

  // Quick Thought Composer state
  const [composerBody, setComposerBody] = useState('');
  const [composerMood, setComposerMood] = useState(DEFAULT_MOOD);
  const [composerChapter, setComposerChapter] = useState('');
  const [showChapterInput, setShowChapterInput] = useState(false);
  const [composerMediaUrl, setComposerMediaUrl] = useState('');
  const [composerError, setComposerError] = useState(null);

  // Feed filter tab state
  const [activeTab, setActiveTab] = useState('stream');

  // Inline card self-reply state
  const [replyingToId, setReplyingToId] = useState(null);
  const [inlineReplyDraft, setInlineReplyDraft] = useState('');
  const [inlineReplyError, setInlineReplyError] = useState(null);

  // Inline 2-step delete confirmation state (zero popup modals)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Right-side sliding EntryDrawer state
  const [drawerState, setDrawerState] = useState({
    isOpen: false,
    mode: null, // 'entry' | 'date' | null
    entryId: null,
    dateKey: null,
    returnToDateKey: null,
  });
  const [drawerReplyDraft, setDrawerReplyDraft] = useState('');
  const [drawerReplyError, setDrawerReplyError] = useState(null);

  // DOM refs managed strictly inside ViewModel
  const composerInputRef = useRef(null);
  const composerMediaInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  // Persist profile to localStorage
  useEffect(() => {
    const res = writeStorageJson(STORAGE_KEYS.PROFILE, profile);
    if (!res.ok) setStorageWarning(res.error);
  }, [profile]);

  // Persist entries to localStorage
  useEffect(() => {
    const res = writeStorageJson(STORAGE_KEYS.ENTRIES, entries);
    if (!res.ok) setStorageWarning(res.error);
  }, [entries]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!drawerState.isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerState((prev) => ({ ...prev, isOpen: false }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerState.isOpen]);

  // Auto-grow Quick Thought Composer textarea
  useEffect(() => {
    const el = composerInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 64)}px`;
  }, [composerBody]);

  // Derived state
  const visibleEntries = useMemo(
    () => filterEntriesByTab(entries, activeTab),
    [entries, activeTab]
  );

  const pinnedBannerEntry = useMemo(() => {
    if (profile.pinnedEntryId) {
      const exact = entries.find(
        (item) => item.id === profile.pinnedEntryId && item.isPinned
      );
      if (exact) return exact;
    }
    return entries.find((item) => item.isPinned) || null;
  }, [entries, profile.pinnedEntryId]);

  const heatmapData = useMemo(() => buildHeatmapMatrix(entries, 16), [entries]);

  const monthlySnapshot = useMemo(
    () => computeMonthlySnapshot(entries),
    [entries]
  );

  const selectedEntry = useMemo(() => {
    if (!drawerState.entryId) return null;
    return entries.find((item) => item.id === drawerState.entryId) || null;
  }, [entries, drawerState.entryId]);

  const selectedDateEntries = useMemo(() => {
    if (!drawerState.dateKey) return [];
    return entries.filter(
      (item) => toLocalDateKey(item.createdAt) === drawerState.dateKey
    );
  }, [entries, drawerState.dateKey]);

  const selectedDateHeading = useMemo(
    () => formatDateHeading(drawerState.dateKey),
    [drawerState.dateKey]
  );

  const tabCounts = useMemo(
    () => ({
      stream: entries.length,
      media: entries.filter((item) => Boolean(item.mediaUrl)).length,
      chapters: entries.filter((item) => Boolean(item.chapter)).length,
      pinned: entries.filter((item) => item.isPinned).length,
    }),
    [entries]
  );

  // Actions: Focus Composer (for "+ New Dump" button)
  const focusComposer = useCallback(() => {
    if (composerInputRef.current) {
      composerInputRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      composerInputRef.current.focus();
    }
  }, []);

  // Actions: Profile Inline Editing
  const startEditingProfile = useCallback(() => {
    setProfileDraft({
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
    });
    setProfileError(null);
    setIsEditingProfile(true);
  }, [profile]);

  const cancelEditingProfile = useCallback(() => {
    setIsEditingProfile(false);
    setProfileError(null);
  }, []);

  const updateProfileDraftField = useCallback((field, value) => {
    setProfileDraft((prev) => ({ ...prev, [field]: value }));
    setProfileError(null);
  }, []);

  const saveProfileEdits = useCallback(() => {
    const result = validateProfilePatch(profileDraft);
    if (!result.isValid) {
      setProfileError(result.error);
      return;
    }
    setProfile((prev) => ({
      ...prev,
      ...result.sanitized,
    }));
    setIsEditingProfile(false);
    setProfileError(null);
    setStorageWarning(null);
  }, [profileDraft]);

  const triggerAvatarPicker = useCallback(() => {
    avatarInputRef.current?.click();
  }, []);

  const triggerBannerPicker = useCallback(() => {
    bannerInputRef.current?.click();
  }, []);

  const handleProfileImageChange = useCallback(async (field, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const maxDim = field === 'avatarUrl' ? 400 : 1400;
      const dataUrl = await readImageAsDataUrl(file, maxDim);
      setProfile((prev) => ({ ...prev, [field]: dataUrl }));
      setStorageWarning(null);
    } catch {
      setStorageWarning('Could not load that image file.');
    }
  }, []);

  const clearBannerImage = useCallback(() => {
    setProfile((prev) => ({ ...prev, bannerUrl: '' }));
  }, []);

  // Actions: Quick Thought Composer
  const handleComposerBodyChange = useCallback((value) => {
    setComposerBody(value);
    setComposerError(null);
  }, []);

  const handleComposerMoodSelect = useCallback((moodKey) => {
    setComposerMood(moodKey);
    setComposerError(null);
  }, []);

  const toggleChapterInput = useCallback(() => {
    setShowChapterInput((prev) => {
      if (prev) setComposerChapter('');
      return !prev;
    });
  }, []);

  const triggerComposerMediaPicker = useCallback(() => {
    composerMediaInputRef.current?.click();
  }, []);

  const handleComposerMediaChange = useCallback(async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 1280);
      setComposerMediaUrl(dataUrl);
      setComposerError(null);
    } catch {
      setComposerError('Could not attach that image.');
    }
  }, []);

  const clearComposerMedia = useCallback(() => {
    setComposerMediaUrl('');
  }, []);

  const submitEntry = useCallback(() => {
    const validation = validateEntryDraft({
      body: composerBody,
      mood: composerMood,
      mediaUrl: composerMediaUrl,
    });

    if (!validation.isValid) {
      setComposerError(validation.error);
      return;
    }

    const newEntry = createEntry({
      body: composerBody,
      mood: composerMood,
      chapter: showChapterInput ? composerChapter : null,
      mediaUrl: composerMediaUrl,
    });

    setEntries((prev) => [newEntry, ...prev]);
    setComposerBody('');
    setComposerChapter('');
    setShowChapterInput(false);
    setComposerMediaUrl('');
    setComposerError(null);
    setStorageWarning(null);
  }, [
    composerBody,
    composerMood,
    composerChapter,
    showChapterInput,
    composerMediaUrl,
  ]);

  const handleComposerKeyDown = useCallback(
    (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        submitEntry();
      }
    },
    [submitEntry]
  );

  // Actions: Entry Pin & Delete
  const togglePinEntry = useCallback((entryId) => {
    setEntries((prev) => {
      const target = prev.find((item) => item.id === entryId);
      if (!target) return prev;
      const nextPinned = !target.isPinned;
      const updated = prev.map((item) =>
        item.id === entryId ? { ...item, isPinned: nextPinned } : item
      );

      setProfile((prevProfile) => {
        if (nextPinned) {
          return { ...prevProfile, pinnedEntryId: entryId };
        }
        if (prevProfile.pinnedEntryId === entryId) {
          const fallbackPinned = updated.find((item) => item.isPinned);
          return {
            ...prevProfile,
            pinnedEntryId: fallbackPinned ? fallbackPinned.id : null,
          };
        }
        return prevProfile;
      });

      return updated;
    });
  }, []);

  const requestDeleteEntry = useCallback((entryId) => {
    setConfirmDeleteId(entryId);
  }, []);

  const cancelDeleteEntry = useCallback(() => {
    setConfirmDeleteId(null);
  }, []);

  const confirmDeleteEntry = useCallback((entryId) => {
    setEntries((prev) => {
      const updated = prev.filter((item) => item.id !== entryId);
      setProfile((prevProfile) => {
        if (prevProfile.pinnedEntryId !== entryId) return prevProfile;
        const fallbackPinned = updated.find((item) => item.isPinned);
        return {
          ...prevProfile,
          pinnedEntryId: fallbackPinned ? fallbackPinned.id : null,
        };
      });
      return updated;
    });

    setConfirmDeleteId(null);
    setReplyingToId((prev) => (prev === entryId ? null : prev));
    setDrawerState((prev) => {
      if (prev.mode === 'entry' && prev.entryId === entryId) {
        if (prev.returnToDateKey) {
          return {
            ...prev,
            mode: 'date',
            entryId: null,
            dateKey: prev.returnToDateKey,
            returnToDateKey: null,
          };
        }
        return { ...prev, isOpen: false, entryId: null };
      }
      return prev;
    });
  }, []);

  // Actions: Self-Reply Threads (Inline Card + Drawer)
  const startInlineReply = useCallback((entryId) => {
    setReplyingToId(entryId);
    setInlineReplyDraft('');
    setInlineReplyError(null);
  }, []);

  const cancelInlineReply = useCallback(() => {
    setReplyingToId(null);
    setInlineReplyDraft('');
    setInlineReplyError(null);
  }, []);

  const submitInlineReply = useCallback(
    (entryId) => {
      const validation = validateReplyDraft(inlineReplyDraft);
      if (!validation.isValid) {
        setInlineReplyError(validation.error);
        return;
      }
      const reply = createReply(inlineReplyDraft);
      setEntries((prev) =>
        prev.map((item) =>
          item.id === entryId
            ? { ...item, replies: [...(item.replies || []), reply] }
            : item
        )
      );
      setReplyingToId(null);
      setInlineReplyDraft('');
      setInlineReplyError(null);
    },
    [inlineReplyDraft]
  );

  const submitDrawerReply = useCallback(
    (entryId) => {
      const validation = validateReplyDraft(drawerReplyDraft);
      if (!validation.isValid) {
        setDrawerReplyError(validation.error);
        return;
      }
      const reply = createReply(drawerReplyDraft);
      setEntries((prev) =>
        prev.map((item) =>
          item.id === entryId
            ? { ...item, replies: [...(item.replies || []), reply] }
            : item
        )
      );
      setDrawerReplyDraft('');
      setDrawerReplyError(null);
    },
    [drawerReplyDraft]
  );

  const deleteReply = useCallback((entryId, replyId) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.id === entryId
          ? {
              ...item,
              replies: (item.replies || []).filter((r) => r.id !== replyId),
            }
          : item
      )
    );
  }, []);

  // Actions: EntryDrawer Open / Navigate / Close
  const openEntryDrawer = useCallback((entryId) => {
    setDrawerReplyDraft('');
    setDrawerReplyError(null);
    setConfirmDeleteId(null);
    setDrawerState({
      isOpen: true,
      mode: 'entry',
      entryId,
      dateKey: null,
      returnToDateKey: null,
    });
  }, []);

  const openDateDrawer = useCallback((dateKey) => {
    setDrawerReplyDraft('');
    setDrawerReplyError(null);
    setConfirmDeleteId(null);
    setDrawerState({
      isOpen: true,
      mode: 'date',
      entryId: null,
      dateKey,
      returnToDateKey: null,
    });
  }, []);

  const openEntryFromDateDrawer = useCallback((entryId) => {
    setDrawerReplyDraft('');
    setDrawerReplyError(null);
    setDrawerState((prev) => ({
      isOpen: true,
      mode: 'entry',
      entryId,
      dateKey: prev.dateKey,
      returnToDateKey: prev.dateKey,
    }));
  }, []);

  const returnToDateDrawer = useCallback(() => {
    setDrawerState((prev) => ({
      ...prev,
      mode: 'date',
      entryId: null,
      dateKey: prev.returnToDateKey,
      returnToDateKey: null,
    }));
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerState((prev) => ({ ...prev, isOpen: false }));
    setConfirmDeleteId(null);
  }, []);

  return {
    // Domain data
    profile,
    entries,
    visibleEntries,
    pinnedBannerEntry,
    heatmapData,
    monthlySnapshot,
    selectedEntry,
    selectedDateEntries,
    selectedDateHeading,
    tabCounts,
    storageWarning,

    // Constants & pure formatters from Model
    moodList: MOOD_LIST,
    inactiveMoodPillClass: INACTIVE_MOOD_PILL_CLASS,
    streamTabs: STREAM_TABS,
    getMoodMeta,
    formatRelativeTime,
    formatFullDateTime,

    // Profile editing state & handlers
    isEditingProfile,
    profileDraft,
    profileError,
    avatarInputRef,
    bannerInputRef,
    startEditingProfile,
    cancelEditingProfile,
    updateProfileDraftField,
    saveProfileEdits,
    triggerAvatarPicker,
    triggerBannerPicker,
    handleProfileImageChange,
    clearBannerImage,

    // Composer state & handlers
    composerBody,
    composerMood,
    composerChapter,
    showChapterInput,
    composerMediaUrl,
    composerError,
    composerInputRef,
    composerMediaInputRef,
    focusComposer,
    handleComposerBodyChange,
    handleComposerMoodSelect,
    setComposerChapter,
    toggleChapterInput,
    triggerComposerMediaPicker,
    handleComposerMediaChange,
    clearComposerMedia,
    submitEntry,
    handleComposerKeyDown,

    // Tabs & Feed handlers
    activeTab,
    setActiveTab,
    replyingToId,
    inlineReplyDraft,
    inlineReplyError,
    confirmDeleteId,
    setInlineReplyDraft,
    startInlineReply,
    cancelInlineReply,
    submitInlineReply,
    togglePinEntry,
    requestDeleteEntry,
    cancelDeleteEntry,
    confirmDeleteEntry,

    // Drawer state & handlers
    drawerState,
    drawerReplyDraft,
    drawerReplyError,
    setDrawerReplyDraft,
    openEntryDrawer,
    openDateDrawer,
    openEntryFromDateDrawer,
    returnToDateDrawer,
    closeDrawer,
    submitDrawerReply,
    deleteReply,
  };
}
