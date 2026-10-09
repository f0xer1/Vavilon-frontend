import { useEffect, useRef } from 'react';
import { useMessages } from '../../i18n/context';
import { addDays, type Day, daysBetween, minDay, startOfWeek } from '../../lib/day';
import type { DayActivity } from '../../lib/stats';
import classes from './Progress.module.css';

const MIN_WEEKS = 20;
const LABELED_WEEKDAY_ROWS = [0, 2, 4];

interface ActivityHeatmapProps {
  activity: Map<Day, DayActivity>;
  firstDay: Day;
  today: Day;
  selected: Day | null;
  onSelect: (day: Day) => void;
}

function intensity(completed: number): number {
  if (completed <= 0) return 0;
  if (completed === 1) return 1;
  if (completed <= 3) return 2;
  if (completed <= 5) return 3;
  return 4;
}

function monthLabels(weeks: Day[], format: (day: Day) => string): string[] {
  const labels = weeks.map((monday, index) => {
    const previous = weeks[index - 1];
    const changed = previous === undefined || previous.slice(0, 7) !== monday.slice(0, 7);
    if (!changed) return '';
    return monday.slice(5, 7) === '01' ? monday.slice(0, 4) : format(monday);
  });
  if (labels[1] || labels[2]) labels[0] = '';
  return labels;
}

export function ActivityHeatmap(props: ActivityHeatmapProps) {
  const t = useMessages();
  const scroller = useRef<HTMLDivElement>(null);
  const earliest = minDay(props.firstDay, addDays(props.today, -7 * (MIN_WEEKS - 1)));
  const start = startOfWeek(earliest);
  const weekCount = Math.floor(daysBetween(start, props.today) / 7) + 1;
  const weeks = Array.from({ length: weekCount }, (_, index) => addDays(start, index * 7));

  useEffect(() => {
    const element = scroller.current;
    if (element) element.scrollLeft = element.scrollWidth;
  }, []);

  return (
    <div className={classes.heatWrap}>
      <div className={classes.weekdays}>
        <span />
        {Array.from({ length: 7 }, (_, row) => addDays(start, row)).map((day, row) => (
          <span key={day}>{LABELED_WEEKDAY_ROWS.includes(row) ? t.format.weekday(day) : ''}</span>
        ))}
      </div>
      <div className={classes.scroll} ref={scroller}>
        <div className={classes.inner}>
          <div className={classes.months}>
            {monthLabels(weeks, t.format.month).map((label, index) => (
              <span key={weeks[index]}>{label}</span>
            ))}
          </div>
          <div className={classes.grid}>
            {weeks.flatMap((monday) =>
              Array.from({ length: 7 }, (_, row) => {
                const day = addDays(monday, row);
                if (day > props.today) return <span key={day} />;
                const dayActivity = props.activity.get(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={classes.cell}
                    aria-label={t.format.day(day)}
                    data-level={intensity(dayActivity?.completed ?? 0)}
                    data-set-back={dayActivity ? dayActivity.setBack > 0 : false}
                    data-selected={day === props.selected}
                    data-before-start={day < props.firstDay}
                    onClick={() => props.onSelect(day)}
                  />
                );
              }),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
