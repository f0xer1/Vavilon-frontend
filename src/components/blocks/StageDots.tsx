import { Group, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';

const DOT_STAGES = [1, 2, 3, 4];
const DOT_SIZE = 7;

export function StageDots({ stage }: { stage: number }) {
  const t = useMessages();
  const extraStages = stage - DOT_STAGES.length;
  return (
    <Group gap={3} wrap="nowrap" aria-label={t.common.stage(stage)}>
      {DOT_STAGES.map((dotStage) => (
        <span
          key={dotStage}
          style={{
            width: DOT_SIZE,
            height: DOT_SIZE,
            borderRadius: '50%',
            background:
              dotStage <= stage
                ? 'var(--mantine-primary-color-filled)'
                : 'var(--mantine-color-default-border)',
          }}
        />
      ))}
      {extraStages > 0 && (
        <Text size="xs" c="dimmed">
          +{extraStages}
        </Text>
      )}
    </Group>
  );
}
