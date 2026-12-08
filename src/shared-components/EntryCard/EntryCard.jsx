import { MessageCircle, Pin, Trash2, User } from 'lucide-react';

/**
 * SHARED COMPONENT: EntryCard
 * Unboxed chronological timeline row with 2px hairline self-reply thread.
 * Private actions only (Reply, Pin, Delete) — zero public metrics.
 * Props-only: zero state, zero effects, zero storage or API calls.
 */

export default function EntryCard({
  entry,
  profile,
  moodMeta,
  relativeTime,
  formatReplyTime,
  isSelected = false,
  isReplying = false,
  replyDraft = '',
  replyError = null,
  isConfirmingDelete = false,
  onOpenEntry,
  onStartReply,
  onCancelReply,
  onChangeReplyDraft,
  onSubmitReply,
  onTogglePin,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}) {
  const replies = entry.replies || [];
  const hasThread = replies.length > 0 || isReplying;

  const handleRowClick = () => {
    if (onOpenEntry) {
      onOpenEntry(entry.id);
    }
  };

  const stop = (event) => {
    event.stopPropagation();
  };

  return (
    <article
      onClick={handleRowClick}
      className={`px-4 py-3.5 border-b border-zinc-200 transition-colors cursor-pointer ${
        isSelected ? 'bg-zinc-50/90' : 'bg-white hover:bg-zinc-50/70'
      }`}
    >
      {/* Main Entry Row */}
      <div className="flex gap-3">
        {/* Avatar + Vertical Thread Hairline */}
        <div className="w-9 shrink-0 flex flex-col items-center">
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

          {hasThread && (
            <div
              aria-hidden="true"
              className={`w-[2px] flex-1 mt-1.5 min-h-[16px] ${
                isReplying || isSelected ? 'bg-green-400' : 'bg-zinc-200'
              }`}
            />
          )}
        </div>

        {/* Content Column */}
        <div className="flex-1 min-w-0">
          {/* Header Metadata */}
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
            <span className="font-semibold text-zinc-950 truncate">
              {profile?.displayName || 'My Sanctuary'}
            </span>
            <span className="text-zinc-500 text-xs truncate">
              {profile?.handle || '@journal'}
            </span>
            <span className="text-zinc-300 text-xs">·</span>
            <time
              dateTime={entry.createdAt}
              className="text-xs text-zinc-500"
            >
              {relativeTime}
            </time>

            {moodMeta && (
              <span
                className={`ml-auto inline-flex items-center gap-1 border rounded-full px-2 py-0.5 text-[11px] font-medium leading-none ${moodMeta.pillClass}`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    entry.mood === 'heavy' ? 'bg-green-400' : moodMeta.dotClass
                  }`}
                />
                {moodMeta.label}
              </span>
            )}
          </div>

          {/* Optional Chapter / Pin Context */}
          {(entry.chapter || entry.isPinned) && (
            <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
              {entry.isPinned && (
                <span className="inline-flex items-center gap-1 text-zinc-700 font-medium">
                  <Pin className="w-3 h-3 text-green-500" strokeWidth={2} />
                  Pinned
                </span>
              )}
              {entry.chapter && (
                <span className="text-zinc-500">#{entry.chapter}</span>
              )}
            </div>
          )}

          {/* Body Text */}
          {entry.body && (
            <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-950 whitespace-pre-wrap break-words">
              {entry.body}
            </p>
          )}

          {/* Attached Local Image */}
          {entry.mediaUrl && (
            <div className="mt-2.5 border border-zinc-200 overflow-hidden bg-white">
              <img
                src={entry.mediaUrl}
                alt="Entry attachment"
                className="w-full max-h-[380px] object-cover block"
              />
            </div>
          )}

          {/* Private Action Bar (Reply, Pin, Delete) */}
          <div
            onClick={stop}
            className="mt-2.5 flex items-center gap-5 text-xs text-zinc-500"
          >
            <button
              type="button"
              onClick={() =>
                isReplying
                  ? onCancelReply && onCancelReply()
                  : onStartReply && onStartReply(entry.id)
              }
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isReplying
                  ? 'text-green-600 font-medium'
                  : 'hover:text-zinc-950'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>
                {replies.length > 0
                  ? `${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}`
                  : 'Reply'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onTogglePin && onTogglePin(entry.id)}
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                entry.isPinned
                  ? 'text-zinc-950 font-medium'
                  : 'hover:text-zinc-950'
              }`}
            >
              <Pin
                className={`w-3.5 h-3.5 ${
                  entry.isPinned ? 'text-green-500' : ''
                }`}
                strokeWidth={1.8}
              />
              <span>{entry.isPinned ? 'Unpin' : 'Pin'}</span>
            </button>

            {isConfirmingDelete ? (
              <span className="ml-auto inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onConfirmDelete && onConfirmDelete(entry.id)}
                  className="text-xs font-semibold text-zinc-950 border-b border-zinc-950 hover:text-green-600 hover:border-green-500 cursor-pointer"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => onCancelDelete && onCancelDelete()}
                  className="text-xs text-zinc-400 hover:text-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onRequestDelete && onRequestDelete(entry.id)}
                className="ml-auto inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-950 transition-colors cursor-pointer"
                aria-label="Delete entry"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Connected Self-Reply Thread Preview */}
      {replies.length > 0 && (
        <div className="mt-1">
          {replies.map((reply, idx) => {
            const isLast = idx === replies.length - 1 && !isReplying;
            return (
              <div key={reply.id} className="flex gap-3 pt-2">
                <div className="w-9 shrink-0 flex flex-col items-center">
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      isSelected ? 'bg-green-500' : 'bg-zinc-300'
                    }`}
                  />
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`w-[2px] flex-1 mt-1 min-h-[12px] ${
                        isSelected ? 'bg-green-400' : 'bg-zinc-200'
                      }`}
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 pb-0.5">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                    <span className="font-medium text-zinc-800">
                      Self-reply
                    </span>
                    <span className="text-zinc-300">·</span>
                    <time dateTime={reply.createdAt}>
                      {formatReplyTime ? formatReplyTime(reply.createdAt) : ''}
                    </time>
                  </div>
                  <p className="mt-0.5 text-sm leading-relaxed text-zinc-800 whitespace-pre-wrap break-words">
                    {reply.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline Borderless Self-Reply Composer */}
      {isReplying && (
        <div onClick={stop} className="flex gap-3 pt-2.5">
          <div className="w-9 shrink-0 flex flex-col items-center">
            <span className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0" />
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              onSubmitReply && onSubmitReply(entry.id);
            }}
            className="flex-1 min-w-0"
          >
            <input
              type="text"
              value={replyDraft}
              onChange={(event) =>
                onChangeReplyDraft && onChangeReplyDraft(event.target.value)
              }
              placeholder="Add a follow-up note to this thread..."
              autoFocus
              className="w-full bg-white text-sm text-zinc-950 placeholder:text-zinc-400 border-b border-green-500 py-1.5"
            />
            {replyError && (
              <p className="mt-1 text-xs text-zinc-600">{replyError}</p>
            )}
            <div className="mt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => onCancelReply && onCancelReply()}
                className="text-xs text-zinc-500 hover:text-zinc-950 px-2 py-1 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-zinc-950 text-white hover:bg-green-500 hover:text-zinc-950 transition-colors px-3 py-1 text-xs font-medium cursor-pointer"
              >
                Add Reply
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  );
}
