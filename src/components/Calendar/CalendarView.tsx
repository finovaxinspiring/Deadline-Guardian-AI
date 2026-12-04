import React, { useState, useMemo } from 'react';
import { Opportunity, Priority } from '@/types';
import { PRIORITY_META } from '@/utils/displayHelpers';

interface CalendarViewProps {
  opportunities: Opportunity[];
  onEdit: (opp: Opportunity) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CalendarView: React.FC<CalendarViewProps> = ({ opportunities, onEdit }) => {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());

  // Build map: day-of-month → opportunities due that day
  const deadlineMap = useMemo(() => {
    const map = new Map<number, Opportunity[]>();
    for (const opp of opportunities) {
      const d = new Date(opp.deadline);
      if (d.getFullYear() === year && d.getMonth() === month) {
        const day = d.getDate();
        if (!map.has(day)) map.set(day, []);
        map.get(day)!.push(opp);
      }
    }
    return map;
  }, [opportunities, year, month]);

  // Calendar grid
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  // Pad to full rows
  while (cells.length % 7 !== 0) cells.push(null);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
    setSelectedDay(null);
  };
  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
    setSelectedDay(null);
  };

  const selectedOpps = selectedDay !== null ? (deadlineMap.get(selectedDay) ?? []) : [];
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Month navigation */}
      <div className="bg-haunt-card border border-haunt-border rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="text-ghost-dim hover:text-spook-orange transition-colors p-2 rounded-lg hover:bg-haunt-cardHover"
            aria-label="Previous month"
          >
            ◀
          </button>
          <div className="text-center">
            <h2 className="font-spooky text-xl text-spook-orange tracking-wide">
              {MONTHS[month]} {year}
            </h2>
            <p className="text-xs text-ghost-dim mt-0.5">
              {deadlineMap.size} deadline day{deadlineMap.size !== 1 ? 's' : ''} this month
            </p>
          </div>
          <button
            onClick={nextMonth}
            className="text-ghost-dim hover:text-spook-orange transition-colors p-2 rounded-lg hover:bg-haunt-cardHover"
            aria-label="Next month"
          >
            ▶
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map(d => (
            <div key={d} className="text-center text-xs text-ghost-dim font-semibold py-1">
              {d}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="h-10" />;
            }

            const opps = deadlineMap.get(day) ?? [];
            const isToday = isCurrentMonth && day === today.getDate();
            const isSelected = day === selectedDay;

            // Highest priority colour for the dot
            const priorities = opps.map(o => o.priority);
            const topPriority =
              priorities.includes(Priority.CRITICAL) ? Priority.CRITICAL :
              priorities.includes(Priority.HIGH) ? Priority.HIGH :
              priorities.includes(Priority.MEDIUM) ? Priority.MEDIUM :
              priorities.includes(Priority.LOW) ? Priority.LOW : null;

            const dotColor =
              topPriority === Priority.CRITICAL ? 'bg-blood' :
              topPriority === Priority.HIGH ? 'bg-pumpkin' :
              topPriority === Priority.MEDIUM ? 'bg-moonbeam' :
              topPriority === Priority.LOW ? 'bg-cauldron' : '';

            return (
              <button
                key={day}
                onClick={() => setSelectedDay(isSelected ? null : day)}
                className={`
                  relative h-10 rounded-lg text-xs font-mono transition-all duration-150 flex flex-col items-center justify-center
                  ${isSelected
                    ? 'bg-spook-orange text-white'
                    : isToday
                    ? 'bg-haunt-cardHover border border-spook-orange text-spook-orange'
                    : opps.length > 0
                    ? 'hover:bg-haunt-cardHover text-ghost-white'
                    : 'text-ghost-dim hover:bg-haunt-bg'
                  }
                `}
                aria-label={`${MONTHS[month]} ${day}${opps.length > 0 ? `, ${opps.length} deadline${opps.length !== 1 ? 's' : ''}` : ''}`}
                aria-pressed={isSelected}
              >
                <span>{day}</span>
                {opps.length > 0 && (
                  <span
                    className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : dotColor}`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      {selectedDay !== null && (
        <div className="bg-haunt-card border border-haunt-border rounded-xl p-4 animate-slide-in">
          <h3 className="text-sm font-semibold text-ghost-white mb-3">
            {MONTHS[month]} {selectedDay}, {year}
            {selectedOpps.length > 0
              ? ` — ${selectedOpps.length} deadline${selectedOpps.length !== 1 ? 's' : ''}`
              : ' — No deadlines'}
          </h3>

          {selectedOpps.length === 0 ? (
            <p className="text-ghost-dim text-xs italic">No opportunities due on this day.</p>
          ) : (
            <div className="space-y-2">
              {selectedOpps.map(opp => {
                const meta = PRIORITY_META[opp.priority];
                return (
                  <button
                    key={opp.id}
                    onClick={() => onEdit(opp)}
                    className="w-full text-left bg-haunt-bg border border-haunt-border hover:border-haunt-borderLight rounded-lg p-3 transition-all duration-150 group"
                    aria-label={`Edit ${opp.title}`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-sm mt-0.5" aria-hidden="true">{meta.icon}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-ghost-white truncate group-hover:text-spook-orange transition-colors">
                          {opp.title}
                        </p>
                        <p className="text-xs text-ghost-dim mt-0.5">{opp.organization}</p>
                      </div>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${meta.bgColor} ${meta.color} border ${meta.borderColor} flex-shrink-0`}>
                        {meta.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-ghost-dim px-1">
        {([Priority.CRITICAL, Priority.HIGH, Priority.MEDIUM, Priority.LOW]).map(p => (
          <span key={p} className="flex items-center gap-1.5">
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${
              p === 'critical' ? 'bg-blood' : p === 'high' ? 'bg-pumpkin' :
              p === 'medium' ? 'bg-moonbeam' : 'bg-cauldron'
            }`} />
            {PRIORITY_META[p].label}
          </span>
        ))}
        <span className="ml-auto italic">Click a day to see deadlines</span>
      </div>
    </div>
  );
};
