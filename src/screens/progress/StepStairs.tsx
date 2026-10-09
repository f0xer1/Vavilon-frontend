import { Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';
import { intervalForStage, type SrsSettings } from '../../lib/srs';
import { masteredStage } from '../../lib/stats';
import classes from './Progress.module.css';

const MAX_BAR_HEIGHT = 72;

export function StepStairs({ counts, settings }: { counts: number[]; settings: SrsSettings }) {
  const t = useMessages();
  const tallest = Math.max(1, ...counts);
  const mastered = masteredStage(settings);
  const label = (step: number) => {
    if (step === 0) return t.progress.blocks.stepNew;
    const days = intervalForStage(step, settings);
    return step === mastered
      ? t.progress.blocks.stepMastered(days)
      : t.progress.blocks.stepDays(days);
  };
  return (
    <div
      className={classes.stairs}
      style={{ gridTemplateColumns: `repeat(${counts.length}, minmax(0, 1fr))` }}
    >
      {counts.map((count, step) => (
        <div key={label(step)} className={classes.stair}>
          <Text size="sm" fw={700}>
            {count}
          </Text>
          <div
            className={classes.stairBar}
            data-step={step}
            data-mastered={step === mastered}
            style={{ height: Math.round((count / tallest) * MAX_BAR_HEIGHT) + 4 }}
          />
          <Text
            size="xs"
            c={step === mastered ? 'green' : 'dimmed'}
            fw={step === mastered ? 700 : 400}
          >
            {label(step)}
          </Text>
        </div>
      ))}
    </div>
  );
}
