import { useMessages } from '../../i18n/context';
import type { WeeklyPoint } from '../../lib/stats';
import classes from './Progress.module.css';

const WIDTH = 320;
const HEIGHT = 120;
const LEFT = 36;
const RIGHT = 8;
const TOP = 8;
const BOTTOM = 22;

function niceMax(value: number): number {
  if (value <= 1) return 2;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const rounded = Math.ceil((value / magnitude) * 2) / 2;
  return Math.ceil((rounded * magnitude) / 2) * 2;
}

export function MasteredChart({ points }: { points: WeeklyPoint[] }) {
  const t = useMessages();
  const first = points[0];
  const latest = points.at(-1);
  if (!first || !latest || points.length < 2) return null;
  const max = niceMax(Math.max(...points.map((point) => point.count)));
  const last = points.length - 1;
  const x = (index: number) => LEFT + (index * (WIDTH - LEFT - RIGHT)) / last;
  const y = (value: number) => TOP + (1 - value / max) * (HEIGHT - TOP - BOTTOM);
  const line = points
    .map(
      (point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(point.count).toFixed(1)}`,
    )
    .join(' ');
  const area = `${line} L${x(last).toFixed(1)} ${y(0).toFixed(1)} L${LEFT} ${y(0).toFixed(1)} Z`;

  return (
    <svg
      className={classes.chart}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={t.progress.blocks.overTime}
    >
      {[0, max / 2, max].map((tick) => (
        <g key={tick}>
          <line
            className={classes.gridLine}
            x1={LEFT}
            x2={WIDTH - RIGHT}
            y1={y(tick)}
            y2={y(tick)}
          />
          <text
            className={classes.axis}
            x={LEFT - 6}
            y={y(tick)}
            textAnchor="end"
            dominantBaseline="central"
          >
            {tick}
          </text>
        </g>
      ))}
      <path className={classes.area} d={area} />
      <path className={classes.line} d={line} />
      <circle className={classes.endpoint} cx={x(last)} cy={y(latest.count)} r={4} />
      <text className={classes.axis} x={LEFT} y={HEIGHT - 5}>
        {t.format.day(first.week)}
      </text>
      <text className={classes.axis} x={WIDTH - RIGHT} y={HEIGHT - 5} textAnchor="end">
        {t.progress.blocks.now}
      </text>
    </svg>
  );
}
