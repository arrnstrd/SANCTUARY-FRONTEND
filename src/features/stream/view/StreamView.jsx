import {
  Camera,
  Hash,
  ImagePlus,
  Pencil,
  Pin,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import AppShell from '../../../shared-components/AppShell/AppShell.jsx';
import EntryCard from '../../../shared-components/EntryCard/EntryCard.jsx';
import EntryDrawer from '../../../shared-components/EntryDrawer/EntryDrawer.jsx';
import MoodHeatmap from '../../../shared-components/MoodHeatmap/MoodHeatmap.jsx';
import { useStreamViewModel } from '../viewmodel/useStreamViewModel.js';

/**
 * VIEW LAYER: Stream Feature (`/`)
 * Pure presentational component (JSX + Tailwind).
 * Calls useStreamViewModel at the top and renders.
 * Zero useState, zero useEffect, zero localStorage or fetch calls.
 */

const EMPTY_TAB_COPY = {
  stream: {
    title: 'Your sanctuary is quiet.',
    description:
      'Dump a raw thought, note how today feels, or drop a photo above. Everything stays private on this device.',
    cta: 'Write first thought',
  },
  media: {
    title: 'No photo memories yet.',
    description:
      'Attach an image to any entry in the composer above to build your private visual archive.',
    cta: 'Add a photo note',
  },
  chapters: {
    title: 'No chapter reflections yet.',
    description:
      'Tag an entry with a #chapter in the composer above to group thoughts by life era or topic.',
    cta: 'Start a chapter note',
  },
  pinned: {
    title: 'Nothing pinned yet.',
    description:
      'Pin any reflection from your stream to anchor it at the top of your sanctuary.',
    cta: null,
  },
};

export default function StreamView() {
  const vm = useStreamViewModel();
  const pinnedMood = vm.pinnedBannerEntry
    ? vm.getMoodMeta(vm.pinnedBannerEntry.mood)
    : null;
  const emptyCopy = EMPTY_TAB_COPY[vm.activeTab] || EMPTY_TAB_COPY.stream;

  const rightSidebar = (
    <div>
      {/* 1. GitHub-Style Mood Heatmap Grid */}
      <MoodHeatmap
        weeks={vm.heatmapData.weeks}
        monthLabels={vm.heatmapData.monthLabels}
        moodList={vm.moodList}
        selectedDateKey={
          vm.drawerState.isOpen && vm.drawerState.mode === 'date'
            ? vm.drawerState.dateKey
            : null
        }
        onSelectDate={vm.openDateDrawer}
        totalEntries={vm.entries.length}
      />

      {/* 2. Monthly Snapshot Stats (Zero punitive streak counters) */}
      <section className="px-5 py-5 border-b border-zinc-200 bg-white">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-950">
            Monthly Snapshot
          </h2>
          <span className="text-[11px] text-zinc-500">
            {vm.monthlySnapshot.monthLabel}
          </span>
        </div>

        <div className="grid grid-cols-3 border-y border-zinc-200 py-3">
          <div>
            <p className="text-lg font-semibold text-zinc-950 leading-none">
              {vm.monthlySnapshot.entryCount}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">Entries</p>
          </div>
          <div className="border-l border-zinc-200 pl-3">
            <p className="text-lg font-semibold text-zinc-950 leading-none">
              {vm.monthlySnapshot.activeDaysCount}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">Days logged</p>
          </div>
          <div className="border-l border-zinc-200 pl-3">
            <p className="text-lg font-semibold text-zinc-950 leading-none">
              {vm.monthlySnapshot.replyCount}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">Self-replies</p>
          </div>
        </div>

        {vm.monthlySnapshot.moodBreakdown.length === 0 ? (
          <p className="mt-3.5 text-xs text-zinc-500 leading-relaxed">
            No mood pattern yet for {vm.monthlySnapshot.monthLabel}. Log at your
            own pace — no streaks, no pressure.
          </p>
        ) : (
          <div className="mt-3.5 space-y-2">
            {vm.monthlySnapshot.moodBreakdown.map((item) => (
              <div key={item.mood} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-zinc-800">
                    <span
                      className={`w-2 h-2 rounded-[2px] ${item.meta.heatmapClass}`}
                    />
                    {item.meta.label}
                  </span>
                  <span className="text-zinc-500">
                    {item.count} ({item.percentage}%)
                  </span>
                </div>
                <div className="h-1 w-full bg-zinc-200/70 overflow-hidden">
                  <div
                    className={`h-full ${item.meta.heatmapClass}`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. AI Monthly Reflection Preview (Phase 2 placeholder) */}
      <section className="px-5 py-5 border-b border-zinc-200 bg-white">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-950 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-green-500" strokeWidth={2} />
            AI Monthly Reflection
          </h2>
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 border border-zinc-200 rounded-full px-2 py-0.5">
            Phase 2
          </span>
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Monthly emotional synthesis and Year Wrapped insights will appear here
          once the backend analytics engine is connected.
        </p>
      </section>
    </div>
  );

  return (
    <>
      <AppShell
        profile={vm.profile}
        onNewDump={vm.focusComposer}
        rightSidebar={rightSidebar}
      >
        {/* Storage warning hairline bar if localStorage quota is ever hit */}
        {vm.storageWarning && (
          <div className="px-4 py-2.5 border-b border-zinc-200 bg-white text-xs text-zinc-800 flex items-center justify-between gap-2">
            <span>{vm.storageWarning}</span>
          </div>
        )}

        {/* 1. X-Style Profile Header (Cover Banner + Overlapping Avatar + Inline Edit) */}
        <header className="border-b border-zinc-200 bg-white">
          {/* Hidden File Inputs for Banner & Avatar */}
          <input
            ref={vm.bannerInputRef}
            type="file"
            accept="image/*"
            onChange={(event) => vm.handleProfileImageChange('bannerUrl', event)}
            className="hidden"
          />
          <input
            ref={vm.avatarInputRef}
            type="file"
            accept="image/*"
            onChange={(event) => vm.handleProfileImageChange('avatarUrl', event)}
            className="hidden"
          />

          {/* Cover Banner */}
          <div className="relative h-36 w-full bg-zinc-100 border-b border-zinc-200 overflow-hidden group">
            {vm.profile.bannerUrl ? (
              <img
                src={vm.profile.bannerUrl}
                alt="Sanctuary cover banner"
                className="w-full h-full object-cover block"
              />
            ) : (
              <div className="w-full h-full flex items-end justify-end p-3">
                <span className="text-[11px] text-zinc-400">
                  Personal Sanctuary
                </span>
              </div>
            )}

            <div className="absolute top-2.5 right-3 flex items-center gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={vm.triggerBannerPicker}
                className="inline-flex items-center gap-1 rounded-full bg-white/95 border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-800 hover:border-green-500 cursor-pointer"
              >
                <Camera className="w-3 h-3" />
                <span>{vm.profile.bannerUrl ? 'Change cover' : 'Add cover'}</span>
              </button>
              {vm.profile.bannerUrl && (
                <button
                  type="button"
                  onClick={vm.clearBannerImage}
                  aria-label="Remove cover banner"
                  className="rounded-full bg-white/95 border border-zinc-200 p-1 text-zinc-600 hover:text-zinc-950 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Avatar Row + Edit Profile Action */}
          <div className="px-4 pb-4">
            <div className="flex items-end justify-between">
              <button
                type="button"
                onClick={vm.triggerAvatarPicker}
                title="Change avatar photo"
                className="relative w-20 h-20 rounded-full border-4 border-white -mt-10 bg-white overflow-hidden flex items-center justify-center group cursor-pointer ring-1 ring-zinc-200"
              >
                {vm.profile.avatarUrl ? (
                  <img
                    src={vm.profile.avatarUrl}
                    alt={vm.profile.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-zinc-400" strokeWidth={1.6} />
                )}
                <span className="absolute inset-0 bg-zinc-950/45 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-4 h-4" />
                </span>
              </button>

              {!vm.isEditingProfile ? (
                <button
                  type="button"
                  onClick={vm.startEditingProfile}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-950 hover:border-green-500 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3 h-3 text-zinc-500" />
                  <span>Edit profile</span>
                </button>
              ) : (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={vm.cancelEditingProfile}
                    className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-950 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={vm.saveProfileEdits}
                    className="rounded-full bg-zinc-950 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors px-3.5 py-1 text-xs font-medium cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            {/* Inline Editable Display Name, Handle & Current Era Bio */}
            {!vm.isEditingProfile ? (
              <div className="mt-3">
                <h1 className="text-lg font-bold tracking-tight text-zinc-950 leading-snug">
                  {vm.profile.displayName}
                </h1>
                <p className="text-xs text-zinc-500">{vm.profile.handle}</p>
                {vm.profile.bio && (
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-900 whitespace-pre-wrap">
                    {vm.profile.bio}
                  </p>
                )}
              </div>
            ) : (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  vm.saveProfileEdits();
                }}
                className="mt-3 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="flex-1">
                    <label
                      htmlFor="profile-display-name"
                      className="block text-[10px] uppercase tracking-wider text-zinc-400"
                    >
                      Display Name
                    </label>
                    <input
                      id="profile-display-name"
                      type="text"
                      value={vm.profileDraft.displayName}
                      onChange={(event) =>
                        vm.updateProfileDraftField(
                          'displayName',
                          event.target.value
                        )
                      }
                      placeholder="Display name"
                      className="w-full bg-white border-b border-green-500 py-1 text-sm font-semibold text-zinc-950"
                    />
                  </div>
                  <div className="sm:w-40">
                    <label
                      htmlFor="profile-handle"
                      className="block text-[10px] uppercase tracking-wider text-zinc-400"
                    >
                      Handle
                    </label>
                    <input
                      id="profile-handle"
                      type="text"
                      value={vm.profileDraft.handle}
                      onChange={(event) =>
                        vm.updateProfileDraftField('handle', event.target.value)
                      }
                      placeholder="@journal"
                      className="w-full bg-white border-b border-green-500 py-1 text-sm text-zinc-700"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-bio"
                    className="block text-[10px] uppercase tracking-wider text-zinc-400"
                  >
                    Current Era Bio
                  </label>
                  <textarea
                    id="profile-bio"
                    rows={2}
                    value={vm.profileDraft.bio}
                    onChange={(event) =>
                      vm.updateProfileDraftField('bio', event.target.value)
                    }
                    placeholder="What chapter of life are you in right now?"
                    className="w-full resize-none bg-white border-b border-green-500 py-1 text-sm text-zinc-950"
                  />
                </div>

                {vm.profileError && (
                  <p className="text-xs text-zinc-700">{vm.profileError}</p>
                )}
              </form>
            )}
          </div>
        </header>

        {/* 2. Pinned Entry Banner (Subtle Hairline Row if an entry is pinned) */}
        {vm.pinnedBannerEntry && (
          <button
            type="button"
            onClick={() => vm.openEntryDrawer(vm.pinnedBannerEntry.id)}
            className="w-full text-left px-4 py-2.5 border-b border-zinc-200 bg-white hover:bg-zinc-50/70 transition-colors flex items-center gap-2.5 cursor-pointer"
          >
            <Pin
              className="w-3.5 h-3.5 text-green-500 shrink-0"
              strokeWidth={2}
            />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 shrink-0">
              Pinned
            </span>
            <span className="text-xs text-zinc-900 truncate flex-1">
              {vm.pinnedBannerEntry.body || 'Photo memory'}
            </span>
            {pinnedMood && (
              <span
                className={`inline-flex items-center border rounded-full px-2 py-0.5 text-[10px] font-medium shrink-0 ${pinnedMood.pillClass}`}
              >
                {pinnedMood.label}
              </span>
            )}
          </button>
        )}

        {/* 3. Borderless Quick Thought Composer */}
        <section
          aria-label="Quick thought composer"
          className="px-4 py-4 border-b border-zinc-200 bg-white"
        >
          <input
            ref={vm.composerMediaInputRef}
            type="file"
            accept="image/*"
            onChange={vm.handleComposerMediaChange}
            className="hidden"
          />

          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-full border border-zinc-200 bg-white overflow-hidden flex items-center justify-center shrink-0 mt-0.5">
              {vm.profile.avatarUrl ? (
                <img
                  src={vm.profile.avatarUrl}
                  alt={vm.profile.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <textarea
                ref={vm.composerInputRef}
                rows={2}
                value={vm.composerBody}
                onChange={(event) =>
                  vm.handleComposerBodyChange(event.target.value)
                }
                onKeyDown={vm.handleComposerKeyDown}
                placeholder="What's on your mind right now?"
                className="w-full border-0 focus:ring-0 resize-none bg-white text-[15px] leading-relaxed text-zinc-950 placeholder:text-zinc-400"
              />

              {/* Optional Inline Chapter Tag Input */}
              {vm.showChapterInput && (
                <div className="mt-1.5 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-green-500 shrink-0" />
                  <input
                    type="text"
                    value={vm.composerChapter}
                    onChange={(event) => vm.setComposerChapter(event.target.value)}
                    placeholder="chapter-name (e.g. rebuilding, late-night)"
                    className="flex-1 bg-white border-b border-green-500 py-0.5 text-xs text-zinc-900 placeholder:text-zinc-400"
                  />
                  <button
                    type="button"
                    onClick={vm.toggleChapterInput}
                    aria-label="Remove chapter tag"
                    className="text-zinc-400 hover:text-zinc-900 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Local Image Attachment Preview */}
              {vm.composerMediaUrl && (
                <div className="relative mt-2.5 border border-zinc-200 overflow-hidden bg-white">
                  <img
                    src={vm.composerMediaUrl}
                    alt="Attachment preview"
                    className="w-full max-h-[300px] object-cover block"
                  />
                  <button
                    type="button"
                    onClick={vm.clearComposerMedia}
                    aria-label="Remove attached image"
                    className="absolute top-2 right-2 rounded-full bg-zinc-950/85 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {vm.composerError && (
                <p className="mt-2 text-xs text-zinc-600">{vm.composerError}</p>
              )}

              {/* Composer Toolbar: Mood Pills Left, Image + Chapter + Post Right */}
              <div className="mt-3 pt-3 border-t border-zinc-100 flex flex-wrap items-center justify-between gap-2.5">
                <div
                  role="radiogroup"
                  aria-label="Select mood"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {vm.moodList.map((mood) => {
                    const isActive = vm.composerMood === mood.id;
                    return (
                      <button
                        key={mood.id}
                        type="button"
                        role="radio"
                        aria-checked={isActive}
                        onClick={() => vm.handleComposerMoodSelect(mood.id)}
                        className={`inline-flex items-center gap-1.5 border rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          isActive ? mood.pillClass : vm.inactiveMoodPillClass
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive && mood.id === 'heavy'
                              ? 'bg-green-400'
                              : mood.dotClass
                          }`}
                        />
                        {mood.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    onClick={vm.toggleChapterInput}
                    title="Tag with a chapter"
                    aria-label="Tag with a chapter"
                    className={`p-1.5 transition-colors cursor-pointer ${
                      vm.showChapterInput
                        ? 'text-green-600'
                        : 'text-zinc-500 hover:text-zinc-950'
                    }`}
                  >
                    <Hash className="w-4 h-4" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    onClick={vm.triggerComposerMediaPicker}
                    title="Attach a photo"
                    aria-label="Attach a photo"
                    className={`p-1.5 transition-colors cursor-pointer ${
                      vm.composerMediaUrl
                        ? 'text-green-600'
                        : 'text-zinc-500 hover:text-zinc-950'
                    }`}
                  >
                    <ImagePlus className="w-4 h-4" strokeWidth={1.8} />
                  </button>

                  <button
                    type="button"
                    onClick={vm.submitEntry}
                    className="rounded-full bg-zinc-950 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors px-4 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Profile Filter Tabs (Stream | Media | Chapters | Pinned) */}
        <nav
          aria-label="Timeline filter tabs"
          className="grid grid-cols-4 border-b border-zinc-200 bg-white sticky top-0 md:top-0 z-20"
        >
          {vm.streamTabs.map((tab) => {
            const isActive = vm.activeTab === tab.id;
            const count = vm.tabCounts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => vm.setActiveTab(tab.id)}
                className={`relative py-3 text-xs sm:text-sm transition-colors cursor-pointer hover:bg-zinc-50/70 ${
                  isActive
                    ? 'font-semibold text-zinc-950 border-b-2 border-green-500'
                    : 'font-normal text-zinc-500 hover:text-zinc-950 border-b-2 border-transparent'
                }`}
              >
                <span>{tab.label}</span>
                {count > 0 && (
                  <span className="ml-1 text-[11px] text-zinc-400 font-normal">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* 5. Chronological Entry Feed (or Welcoming Empty State) */}
        <section aria-label="Journal stream">
          {vm.visibleEntries.length === 0 ? (
            <div className="px-6 py-16 text-center bg-white">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 mb-3" />
              <h2 className="text-base font-semibold text-zinc-950">
                {emptyCopy.title}
              </h2>
              <p className="mt-1.5 max-w-sm mx-auto text-sm text-zinc-500 leading-relaxed">
                {emptyCopy.description}
              </p>
              {emptyCopy.cta && (
                <button
                  type="button"
                  onClick={vm.focusComposer}
                  className="mt-5 inline-flex items-center rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-medium text-zinc-950 hover:border-green-500 transition-colors cursor-pointer"
                >
                  {emptyCopy.cta}
                </button>
              )}
            </div>
          ) : (
            <div>
              {vm.visibleEntries.map((entry) => (
                <EntryCard
                  key={entry.id}
                  entry={entry}
                  profile={vm.profile}
                  moodMeta={vm.getMoodMeta(entry.mood)}
                  relativeTime={vm.formatRelativeTime(entry.createdAt)}
                  formatReplyTime={vm.formatRelativeTime}
                  isSelected={
                    vm.drawerState.isOpen &&
                    vm.drawerState.mode === 'entry' &&
                    vm.drawerState.entryId === entry.id
                  }
                  isReplying={vm.replyingToId === entry.id}
                  replyDraft={vm.inlineReplyDraft}
                  replyError={vm.inlineReplyError}
                  isConfirmingDelete={vm.confirmDeleteId === entry.id}
                  onOpenEntry={vm.openEntryDrawer}
                  onStartReply={vm.startInlineReply}
                  onCancelReply={vm.cancelInlineReply}
                  onChangeReplyDraft={vm.setInlineReplyDraft}
                  onSubmitReply={vm.submitInlineReply}
                  onTogglePin={vm.togglePinEntry}
                  onRequestDelete={vm.requestDeleteEntry}
                  onCancelDelete={vm.cancelDeleteEntry}
                  onConfirmDelete={vm.confirmDeleteEntry}
                />
              ))}
            </div>
          )}
        </section>
      </AppShell>

      {/* Right-Side Sliding EntryDrawer (~30% width, zero backdrop dimming) */}
      <EntryDrawer
        isOpen={vm.drawerState.isOpen}
        mode={vm.drawerState.mode}
        selectedEntry={vm.selectedEntry}
        selectedDateKey={vm.drawerState.dateKey}
        selectedDateHeading={vm.selectedDateHeading}
        dateEntries={vm.selectedDateEntries}
        profile={vm.profile}
        getMoodMeta={vm.getMoodMeta}
        formatFullDateTime={vm.formatFullDateTime}
        formatRelativeTime={vm.formatRelativeTime}
        drawerReplyDraft={vm.drawerReplyDraft}
        drawerReplyError={vm.drawerReplyError}
        confirmDeleteId={vm.confirmDeleteId}
        canReturnToDate={Boolean(vm.drawerState.returnToDateKey)}
        onReturnToDate={vm.returnToDateDrawer}
        onClose={vm.closeDrawer}
        onSelectEntry={vm.openEntryFromDateDrawer}
        onChangeDrawerReplyDraft={vm.setDrawerReplyDraft}
        onSubmitDrawerReply={vm.submitDrawerReply}
        onDeleteReply={vm.deleteReply}
        onTogglePin={vm.togglePinEntry}
        onRequestDelete={vm.requestDeleteEntry}
        onCancelDelete={vm.cancelDeleteEntry}
        onConfirmDelete={vm.confirmDeleteEntry}
      />
    </>
  );
}
