import { ArrowLeft, Calendar, Pin, Trash2, User, X } from 'lucide-react';

/**
 * SHARED COMPONENT: EntryDrawer
 * Compact ~30% width right-side sliding panel that opens on entry or
 * active heatmap cell click without dimming or blurring the main feed.
 * Props-only: zero state, zero effects, zero storage or API calls.
 */

export default function EntryDrawer({
  isOpen = false,
  mode = null,
  selectedEntry = null,
  selectedDateKey = null,
  selectedDateHeading = '',
  dateEntries = [],
  profile = null,
  getMoodMeta,
  formatFullDateTime,
  formatRelativeTime,
  drawerReplyDraft = '',
  drawerReplyError = null,
  confirmDeleteId = null,
  canReturnToDate = false,
  onReturnToDate,
  onClose,
  onSelectEntry,
  onChangeDrawerReplyDraft,
  onSubmitDrawerReply,
  onDeleteReply,
  onTogglePin,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  const entryMood =
    selectedEntry && getMoodMeta ? getMoodMeta(selectedEntry.mood) : null;

  return (
    <aside
      aria-label="Entry details drawer"
      aria-hidden={!isOpen}
      className={`fixed top-0 right-0 h-screen w-full sm:w-[30vw] min-w-[340px] max-w-[460px] bg-white border-l border-zinc-200 z-40 flex flex-col transition-transform duration-200 ease-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
      }`}
    >
      {/* Drawer Header */}
      <div className="px-4 py-3.5 border-b border-zinc-200 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {mode === 'entry' && canReturnToDate && (
            <button
              type="button"
              onClick={onReturnToDate}
              aria-label="Back to day entries"
              className="p-1 -ml-1 text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
          <h2 className="text-sm font-semibold text-zinc-950 truncate">
            {mode === 'date'
              ? selectedDateHeading || selectedDateKey
              : 'Entry Thread'}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close drawer"
          className="p-1 text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* MODE 1: Inspect Single Entry & Full Self-Reply Thread */}
      {mode === 'entry' && selectedEntry && (
        <>
          <div className="flex-1 overflow-y-auto">
            <div className="px-4 py-4 border-b border-zinc-200">
              {/* Author + Mood */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full border border-zinc-200 bg-white overflow-hidden flex items-center justify-center shrink-0">
                    {profile?.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.displayName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-950 truncate">
                      {profile?.displayName || 'My Sanctuary'}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {profile?.handle || '@journal'}
                    </p>
                  </div>
                </div>

                {entryMood && (
                  <span
                    className={`inline-flex items-center gap-1 border rounded-full px-2.5 py-0.5 text-[11px] font-medium shrink-0 ${entryMood.pillClass}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        selectedEntry.mood === 'heavy'
                          ? 'bg-green-400'
                          : entryMood.dotClass
                      }`}
                    />
                    {entryMood.label}
                  </span>
                )}
              </div>

              {/* Body */}
              {selectedEntry.body && (
                <p className="mt-4 text-[15px] leading-relaxed text-zinc-950 whitespace-pre-wrap break-words">
                  {selectedEntry.body}
                </p>
              )}

              {/* Media Attachment */}
              {selectedEntry.mediaUrl && (
                <div className="mt-3 border border-zinc-200 overflow-hidden bg-white">
                  <img
                    src={selectedEntry.mediaUrl}
                    alt="Entry attachment"
                    className="w-full max-h-[420px] object-contain bg-white block"
                  />
                </div>
              )}

              {/* Timestamp & Chapter */}
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                <time dateTime={selectedEntry.createdAt}>
                  {formatFullDateTime
                    ? formatFullDateTime(selectedEntry.createdAt)
                    : selectedEntry.createdAt}
                </time>
                {selectedEntry.chapter && (
                  <>
                    <span className="text-zinc-300">·</span>
                    <span className="text-zinc-700 font-medium">
                      #{selectedEntry.chapter}
                    </span>
                  </>
                )}
              </div>

              {/* Private Actions */}
              <div className="mt-3.5 pt-3 border-t border-zinc-200 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => onTogglePin && onTogglePin(selectedEntry.id)}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    selectedEntry.isPinned
                      ? 'text-zinc-950 font-medium'
                      : 'text-zinc-500 hover:text-zinc-950'
                  }`}
                >
                  <Pin
                    className={`w-3.5 h-3.5 ${
                      selectedEntry.isPinned ? 'text-green-500' : ''
                    }`}
                    strokeWidth={1.8}
                  />
                  <span>
                    {selectedEntry.isPinned ? 'Pinned to profile' : 'Pin entry'}
                  </span>
                </button>

                {confirmDeleteId === selectedEntry.id ? (
                  <span className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmDelete && onConfirmDelete(selectedEntry.id)
                      }
                      className="font-semibold text-zinc-950 border-b border-zinc-950 hover:text-green-600 hover:border-green-500 cursor-pointer"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={onCancelDelete}
                      className="text-zinc-400 hover:text-zinc-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onRequestDelete && onRequestDelete(selectedEntry.id)
                    }
                    className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-950 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>

            {/* Self-Reply Thread Section */}
            <div className="px-4 py-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Self-Reply Thread ({selectedEntry.replies?.length || 0})
                </h3>
              </div>

              {(!selectedEntry.replies ||
                selectedEntry.replies.length === 0) ? (
                <p className="text-xs text-zinc-500 leading-relaxed">
                  No follow-up notes yet. Add a reflection below to continue
                  this thread over time.
                </p>
              ) : (
                <div>
                  {selectedEntry.replies.map((reply, idx) => {
                    const isLast = idx === selectedEntry.replies.length - 1;
                    return (
                      <div key={reply.id} className="flex gap-3 pb-3">
                        <div className="w-4 shrink-0 flex flex-col items-center">
                          <span className="w-2 h-2 rounded-full bg-green-400 mt-1.5 shrink-0" />
                          {!isLast && (
                            <div
                              aria-hidden="true"
                              className="w-[2px] flex-1 bg-zinc-200 mt-1 min-h-[16px]"
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                            <time dateTime={reply.createdAt}>
                              {formatFullDateTime
                                ? formatFullDateTime(reply.createdAt)
                                : reply.createdAt}
                            </time>
                            {onDeleteReply && (
                              <button
                                type="button"
                                onClick={() =>
                                  onDeleteReply(selectedEntry.id, reply.id)
                                }
                                aria-label="Remove self-reply"
                                className="text-zinc-300 hover:text-zinc-900 transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-zinc-900 whitespace-pre-wrap break-words">
                            {reply.body}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Borderless Reply Composer */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitDrawerReply && onSubmitDrawerReply(selectedEntry.id);
            }}
            className="px-4 py-3 border-t border-zinc-200 bg-white shrink-0"
          >
            <textarea
              rows={2}
              value={drawerReplyDraft}
              onChange={(event) =>
                onChangeDrawerReplyDraft &&
                onChangeDrawerReplyDraft(event.target.value)
              }
              placeholder="Write a follow-up thought to yourself..."
              className="w-full resize-none border-0 border-b border-zinc-200 focus:border-green-500 bg-white text-sm text-zinc-950 placeholder:text-zinc-400 py-1.5 transition-colors"
            />
            {drawerReplyError && (
              <p className="mt-1 text-xs text-zinc-600">{drawerReplyError}</p>
            )}
            <div className="mt-2.5 flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-zinc-950 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors px-4 py-1.5 text-xs font-medium cursor-pointer"
              >
                Add Note
              </button>
            </div>
          </form>
        </>
      )}

      {/* MODE 2: Inspect All Entries From Clicked Heatmap Date */}
      {mode === 'date' && (
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-3 border-b border-zinc-200 flex items-center gap-2 text-xs text-zinc-500">
            <Calendar className="w-3.5 h-3.5 text-green-500" />
            <span>
              {dateEntries.length}{' '}
              {dateEntries.length === 1 ? 'entry' : 'entries'} logged on this
              day
            </span>
          </div>

          {dateEntries.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-zinc-500">
                No entries remaining for this day.
              </p>
            </div>
          ) : (
            <div>
              {dateEntries.map((entry) => {
                const mood = getMoodMeta ? getMoodMeta(entry.mood) : null;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelectEntry && onSelectEntry(entry.id)}
                    className="w-full text-left px-4 py-3.5 border-b border-zinc-200 hover:bg-zinc-50/70 transition-colors cursor-pointer block"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <time
                        dateTime={entry.createdAt}
                        className="text-xs text-zinc-500"
                      >
                        {formatRelativeTime
                          ? formatRelativeTime(entry.createdAt)
                          : entry.createdAt}
                      </time>
                      {mood && (
                        <span
                          className={`inline-flex items-center gap-1 border rounded-full px-2 py-0.5 text-[11px] font-medium ${mood.pillClass}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              entry.mood === 'heavy'
                                ? 'bg-green-400'
                                : mood.dotClass
                            }`}
                          />
                          {mood.label}
                        </span>
                      )}
                    </div>

                    {entry.body && (
                      <p className="mt-1.5 text-sm text-zinc-950 line-clamp-4 whitespace-pre-wrap break-words">
                        {entry.body}
                      </p>
                    )}

                    {entry.mediaUrl && (
                      <div className="mt-2 border border-zinc-200 overflow-hidden">
                        <img
                          src={entry.mediaUrl}
                          alt="Attachment thumbnail"
                          className="w-full h-32 object-cover block"
                        />
                      </div>
                    )}

                    <div className="mt-2 flex items-center gap-2 text-[11px] text-zinc-500">
                      {entry.chapter && <span>#{entry.chapter}</span>}
                      {entry.replies?.length > 0 && (
                        <span>
                          {entry.replies.length}{' '}
                          {entry.replies.length === 1 ? 'reply' : 'replies'}
                        </span>
                      )}
                      <span className="ml-auto text-zinc-400">
                        Open thread →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
