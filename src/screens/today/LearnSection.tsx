import { Stack, Title } from '@mantine/core';
import { BlockRow } from '../../components/blocks/BlockRow';
import { type StartRequest, singleBlockRequest } from '../../components/session/startRequests';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

interface LearnSectionProps {
  blocks: BlockInfo[];
  today: Day;
  onStart: (request: StartRequest) => void;
}

export function LearnSection({ blocks, today, onStart }: LearnSectionProps) {
  if (blocks.length === 0) return null;
  return (
    <Stack gap="xs">
      <Title order={4}>Вивчити</Title>
      {blocks.map((info) => (
        <BlockRow
          key={info.block.id}
          info={info}
          today={today}
          onClick={() => onStart(singleBlockRequest(info))}
        />
      ))}
    </Stack>
  );
}
