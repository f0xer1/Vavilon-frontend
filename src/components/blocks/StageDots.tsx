import { Box, Group, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';

const DOT_STAGES = [1, 2, 3, 4];
const DOT_SIZE = 7;

export function StageDots({ stage }: { stage: number }) {
  const t = useMessages();
  const extraStages = stage - DOT_STAGES.length;
  return (
    <Group gap="xxs" wrap="nowrap" aria-label={t.common.stage(stage)}>
      {DOT_STAGES.map((dotStage) => (
        <Box
          key={dotStage}
          component="span"
          w={DOT_SIZE}
          h={DOT_SIZE}
          bdrs="xl"
          bg={
            dotStage <= stage
              ? 'var(--mantine-primary-color-filled)'
              : 'var(--mantine-color-default-border)'
          }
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
