/**
 * SHARED COMPONENT: MoodHeatmap
 * GitHub-style mood activity grid with soft neutral inactive squares and
 * clickable active day cells.
 * Props-only: zero state, zero effects, zero storage or API calls.
 */

export default function MoodHeatmap({
  weeks = [],
  monthLabels = [],
  moodList = [],
  selectedDateKey = null,
  onSelectDate,
  totalEntries = 0,
}) {
  const monthLabelByWeek = new Map(
    monthLabels.map((item) => [item.weekIndex, item.label])
  );

  return (
    <section className="px-5 py-5 border-b border-zinc-200 bg-white">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-950">
          Mood Activity
        </h2>
        <span className="text-[11px] text-zinc-500">Last 16 weeks</span>
      </div>

      {/* Month Axis Labels */}
      <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[3px] mb-1.5">
        {weeks.map((_, weekIdx) => (
          <div
            key={`month-${weekIdx}`}
            className="text-[10px] leading-none text-zinc-400 truncate"
          >
            {monthLabelByWeek.get(weekIdx) || ''}
          </div>
        ))}
      </div>

      {/* Heatmap Matrix (16 week columns x 7 day rows) */}
      <div
        role="grid"
        aria-label="Mood activity heatmap"
        className="grid grid-cols-[repeat(16,minmax(0,1fr))] gap-[3px]"
      >
        {weeks.map((week, weekIdx) => (
          <div key={`week-${weekIdx}`} className="flex flex-col gap-[3px]">
            {week.map((day) => {
              if (day.isFuture) {
                return (
                  <span
                    key={day.dateKey}
                    aria-hidden="true"
                    className="w-full aspect-square rounded-[2px] bg-transparent"
                  />
                );
              }

              const isActive = day.count > 0;
              const isSelected = selectedDateKey === day.dateKey;
              const titleText = isActive
                ? `${day.dateLabel} · ${day.count} ${
                    day.count === 1 ? 'entry' : 'entries'
                  }`
                : `${day.dateLabel} · Quiet day`;

              if (!isActive) {
                return (
                  <span
                    key={day.dateKey}
                    title={titleText}
                    className={`w-full aspect-square rounded-[2px] ${
                      day.heatmapClass
                    } ${day.isToday ? 'border-zinc-400' : ''}`}
                  />
                );
              }

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  title={titleText}
                  aria-label={titleText}
                  onClick={() => onSelectDate && onSelectDate(day.dateKey)}
                  className={`w-full aspect-square rounded-[2px] cursor-pointer transition-transform hover:scale-110 ${
                    day.heatmapClass
                  } ${
                    isSelected
                      ? 'ring-1 ring-offset-1 ring-zinc-950'
                      : ''
                  }`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Mood Legend */}
      <div className="mt-3.5 pt-3 border-t border-zinc-100 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {moodList.map((mood) => (
          <span
            key={mood.id}
            className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500"
          >
            <span
              className={`w-2.5 h-2.5 rounded-[2px] ${mood.heatmapClass}`}
            />
            <span>{mood.label}</span>
          </span>
        ))}
      </div>

      {totalEntries === 0 && (
        <p className="mt-3 text-xs text-zinc-500 leading-relaxed">
          Empty days stay soft and neutral. Your first entry will light up
          today&apos;s square.
        </p>
      )}
    </section>
  );
}
