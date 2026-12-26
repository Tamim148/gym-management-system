'use client';

import { useState } from 'react';

export interface BusyHoursData {
  weeks: number;
  /** days[0 = Sunday][hour] as a percentage of the busiest hour of the week, or null without enough history. */
  days: number[][] | null;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
// Reception hours. Nights are always the quietest, which is no help to someone planning a visit.
const STAFFED = Array.from({ length: 17 }, (_, i) => i + 6);

export function BusyHours({ data }: { data: BusyHoursData & { days: number[][] } }) {
  // Dhaka is UTC+6 all year.
  const [now] = useState(() => new Date(Date.now() + 6 * 60 * 60 * 1000));
  const [day, setDay] = useState(now.getUTCDay());
  const [hovered, setHovered] = useState<number | null>(null);
  const hours = data.days[day];
  const isToday = day === now.getUTCDay();
  const quietest = STAFFED.reduce((a, b) => (hours[b] < hours[a] ? b : a));
  const busiest = STAFFED.reduce((a, b) => (hours[b] > hours[a] ? b : a));
  // Keeps a label above its bar without running off either end of the chart.
  const over = (h: number) => {
    const at = ((h + 0.5) / 24) * 100;
    return { left: `${at}%`, translate: `-${at}% 0` };
  };

  return (
    <div>
      <div role="group" aria-label="Day" className="grid grid-cols-7 gap-1 sm:flex sm:gap-2">
        {DAYS.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === day}
            aria-label={name}
            onClick={() => setDay(i)}
            className={`min-h-12 rounded-xl border text-sm font-bold transition-colors sm:min-w-16 ${
              i === day ? 'border-chalk bg-chalk text-black' : 'border-steel text-silver hover:border-chrome hover:text-chalk'
            }`}
          >
            {name.slice(0, 3)}
          </button>
        ))}
      </div>

      <p className="mt-8 max-w-2xl text-xl text-chalk" aria-live="polite">
        {DAYS[day]}s are quietest around {hourLabel(quietest)} and busiest around {hourLabel(busiest)}.
      </p>

      <div className="relative mt-8 pt-8" aria-hidden="true" onPointerLeave={() => setHovered(null)}>
        {isToday && hovered === null ? (
          <span className="absolute top-0 text-sm font-bold text-chalk" style={over(now.getUTCHours())}>
            Now
          </span>
        ) : null}
        {hovered !== null ? (
          <span className="absolute top-0 text-sm whitespace-nowrap text-silver" style={over(hovered)}>
            <span className="font-bold text-chalk">{hourLabel(hovered)}</span> · {hours[hovered]}% of the week&apos;s peak
          </span>
        ) : null}
        <div className="grid h-48 grid-cols-24 border-b border-steel md:h-64">
          {hours.map((value, h) => {
            const current = isToday && h === now.getUTCHours();
            const labelled = hovered === null ? current : hovered === h;
            return (
              // The whole column is the hover target; touch taps land here too.
              <div key={h} className="flex flex-col items-center justify-end px-px" onPointerEnter={() => setHovered(h)}>
                {/* Ties the label above the chart to its bar. */}
                {labelled ? <span className="w-px flex-1 bg-chrome/50" /> : null}
                <div
                  className={`w-full max-w-6 rounded-t transition-[height] duration-500 ease-out-expo motion-reduce:transition-none ${
                    current ? 'bg-crimson' : hovered === h ? 'bg-silver' : 'bg-zinc-500'
                  }`}
                  style={{ height: `${value}%`, minHeight: 2 }}
                />
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-4 pt-2 text-xs text-chrome">
          {[0, 6, 12, 18].map((h) => (
            <span key={h}>{hourLabel(h)}</span>
          ))}
        </div>
      </div>

      {/* The wrapper hides it: a table ignores sr-only's 1px width and would widen the page on phones. */}
      <div className="sr-only">
        <table>
          <caption>How busy {DAYS[day]}s are, as a percentage of the busiest hour of the week</caption>
          <tbody>
            {hours.map((value, h) => (
              <tr key={h}>
                <th scope="row">{hourLabel(h)}</th>
                <td>{value}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-6 text-sm text-chrome">From gate entries over the last {data.weeks} weeks.</p>
    </div>
  );
}
