import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  EyeOff,
  PlusCircle,
  RefreshCw,
} from 'lucide-react';
import { TimelineEvent } from '../types';
import { formatDate, formatDateTime, formatINR } from '../utils/format';

interface ProfileActivitySectionProps {
  timeline: TimelineEvent[];
  emptyMessage?: string;
}

interface DayCell {
  dateKey: string;
  count: number;
  events: TimelineEvent[];
  inYear: boolean;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getIntensityClass(count: number): string {
  if (count <= 0) return 'bg-slate-100 hover:ring-slate-300';
  if (count === 1) return 'bg-emerald-200 hover:ring-emerald-400';
  if (count === 2) return 'bg-emerald-400 hover:ring-emerald-500';
  return 'bg-emerald-600 hover:ring-emerald-700';
}

export const ProfileActivitySection: React.FC<ProfileActivitySectionProps> = ({
  timeline,
  emptyMessage = 'No public activity recorded yet.',
}) => {
  const availableYears = useMemo(() => {
    const years = new Set<number>([2026]);
    timeline.forEach((ev) => {
      const y = new Date(ev.date).getFullYear();
      if (!Number.isNaN(y)) years.add(y);
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [timeline]);

  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] ?? 2026);
  const [activeDay, setActiveDay] = useState<DayCell | null>(null);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    timeline.forEach((ev) => {
      const d = new Date(ev.date);
      if (Number.isNaN(d.getTime())) return;
      const key = toDateKey(d);
      const list = map.get(key) ?? [];
      list.push(ev);
      map.set(key, list);
    });
    return map;
  }, [timeline]);

  const { weeks, monthLabels, totalYearActivities } = useMemo(() => {
    const jan1 = new Date(selectedYear, 0, 1);
    const dec31 = new Date(selectedYear, 11, 31);
    const start = new Date(jan1);
    start.setDate(jan1.getDate() - jan1.getDay()); // Sunday of week 0

    const end = new Date(dec31);
    end.setDate(dec31.getDate() + (6 - dec31.getDay())); // Saturday of last week

    const weekCols: DayCell[][] = [];
    const labels: { weekIndex: number; label: string }[] = [];
    let yearTotal = 0;
    let lastMonth = -1;

    const cursor = new Date(start);
    let weekIdx = 0;

    while (cursor <= end) {
      const week: DayCell[] = [];
      for (let day = 0; day < 7; day++) {
        const inYear = cursor.getFullYear() === selectedYear;
        const key = toDateKey(cursor);
        const dayEvents = inYear ? eventsByDay.get(key) ?? [] : [];
        if (inYear) {
          yearTotal += dayEvents.length;
          if (cursor.getDate() <= 7 && cursor.getMonth() !== lastMonth && day === 0) {
            labels.push({ weekIndex: weekIdx, label: MONTH_NAMES[cursor.getMonth()] });
            lastMonth = cursor.getMonth();
          } else if (weekIdx === 0 && day === 0 && inYear) {
            labels.push({ weekIndex: 0, label: MONTH_NAMES[0] });
            lastMonth = 0;
          }
        }
        week.push({
          dateKey: key,
          count: dayEvents.length,
          events: dayEvents,
          inYear,
        });
        cursor.setDate(cursor.getDate() + 1);
      }
      weekCols.push(week);
      weekIdx++;
    }

    // Ensure Jan label if Jan 1 was mid-week
    if (labels.length === 0 || labels[0].label !== 'Jan') {
      labels.unshift({ weekIndex: 0, label: 'Jan' });
    }

    return { weeks: weekCols, monthLabels: labels, totalYearActivities: yearTotal };
  }, [selectedYear, eventsByDay]);

  return (
    <div className="space-y-6">
      {/* GitHub-Style Activity Heatmap */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Activity Heatmap
            </h3>
            <p className="text-xs text-slate-500">
              {totalYearActivities}{' '}
              {totalYearActivities === 1 ? 'activity' : 'activities'} in {selectedYear}{' '}
              (requests created & contributions made)
            </p>
          </div>

          <select
            value={selectedYear}
            onChange={(e) => {
              setSelectedYear(Number(e.target.value));
              setActiveDay(null);
            }}
            aria-label="Select activity year"
            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-slate-900 focus:outline-none"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="inline-block min-w-full">
            {/* Month labels */}
            <div className="mb-1.5 flex pl-8 text-[10px] font-medium text-slate-400">
              {weeks.map((_, wIdx) => {
                const match = monthLabels.find((m) => m.weekIndex === wIdx);
                return (
                  <div key={wIdx} className="w-[14px] shrink-0">
                    {match ? match.label : ''}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-1.5">
              {/* Day labels */}
              <div className="flex w-6 shrink-0 flex-col justify-between py-[2px] text-[10px] text-slate-400">
                <span></span>
                <span>Mon</span>
                <span></span>
                <span>Wed</span>
                <span></span>
                <span>Fri</span>
                <span></span>
              </div>

              {/* Grid */}
              <div className="flex gap-[3px]">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[3px]">
                    {week.map((cell) => {
                      if (!cell.inYear) {
                        return <div key={cell.dateKey} className="h-[11px] w-[11px]" />;
                      }
                      const isSelected = activeDay?.dateKey === cell.dateKey;
                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          onMouseEnter={() => setActiveDay(cell)}
                          onClick={() => setActiveDay(cell)}
                          title={`${formatDate(cell.dateKey)}: ${cell.count} ${
                            cell.count === 1 ? 'activity' : 'activities'
                          }`}
                          aria-label={`${formatDate(cell.dateKey)}: ${cell.count} activities`}
                          className={`h-[11px] w-[11px] rounded-[2px] transition-all hover:ring-2 ${getIntensityClass(
                            cell.count
                          )} ${isSelected ? 'ring-2 ring-slate-900' : ''}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tooltip / Day Summary & Legend */}
        <div className="mt-3 flex flex-col justify-between gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
          <div className="text-xs text-slate-600">
            {activeDay ? (
              activeDay.count === 0 ? (
                <span>
                  <strong className="text-slate-900">{formatDate(activeDay.dateKey)}</strong>: No recorded activity
                </span>
              ) : (
                <span>
                  <strong className="text-slate-900">{formatDate(activeDay.dateKey)}</strong>:{' '}
                  {activeDay.events
                    .map((ev) =>
                      ev.type === 'request_created'
                        ? `Created request (${formatINR(ev.amount)})`
                        : ev.type === 'return_recorded'
                        ? `Recorded return (${formatINR(ev.amount)})`
                        : ev.type === 'return_acknowledged'
                        ? `Confirmed return (${formatINR(ev.amount)})`
                        : `Contributed ${formatINR(ev.amount)}`
                    )
                    .join(' · ')}
                </span>
              )
            ) : (
              <span className="text-slate-400">
                Hover or tap any day square to inspect activity details.
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>Less</span>
            <span className="h-3 w-3 rounded-[2px] bg-slate-100" />
            <span className="h-3 w-3 rounded-[2px] bg-emerald-200" />
            <span className="h-3 w-3 rounded-[2px] bg-emerald-400" />
            <span className="h-3 w-3 rounded-[2px] bg-emerald-600" />
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Detailed Chronological Activity Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Activity Timeline
            </h3>
            <p className="text-xs text-slate-500">
              Chronological record of requests created and contributions made
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {timeline.length} {timeline.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        {timeline.length === 0 ? (
          <div className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            {emptyMessage}
          </div>
        ) : (
          <div className="space-y-4">
            {timeline.map((event) => {
              const isRequest = event.type === 'request_created';
              const isReturnRecorded = event.type === 'return_recorded';
              const isReturnAck = event.type === 'return_acknowledged';
              const label = isRequest
                ? 'Created a request'
                : isReturnRecorded
                ? 'Recorded a return'
                : isReturnAck
                ? 'Confirmed a return'
                : 'Contributed to a request';

              return (
                <div
                  key={event.id}
                  className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isRequest
                        ? 'bg-slate-900 text-white'
                        : isReturnRecorded || isReturnAck
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {isRequest ? (
                      <PlusCircle className="h-4 w-4" />
                    ) : isReturnRecorded ? (
                      <RefreshCw className="h-4 w-4" />
                    ) : isReturnAck ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isRequest
                              ? 'bg-slate-200 text-slate-800'
                              : isReturnRecorded || isReturnAck
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {label}
                        </span>
                        {event.isAnonymous && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            <EyeOff className="h-3 w-3" />
                            Anonymous
                          </span>
                        )}
                      </div>

                      <span className="text-sm font-bold text-slate-900">
                        {formatINR(event.amount)}
                      </span>
                    </div>

                    <Link
                      to={`/requests/${event.requestId}`}
                      className="block text-sm font-semibold text-slate-900 hover:underline"
                    >
                      {event.requestTitle}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateTime(event.date)}
                      </span>
                      {isRequest && event.category && (
                        <span>Category: {event.category}</span>
                      )}
                      {isRequest && (
                        <span>Amount requested: {formatINR(event.amount)}</span>
                      )}
                      {!isRequest && event.recipientName && (
                        <span>Recipient: {event.recipientName}</span>
                      )}
                      {isReturnAck && event.actorName && (
                        <span>From: {event.actorName}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
