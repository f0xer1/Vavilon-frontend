import { Stack, Title } from '@mantine/core';
import { BlockRow } from '../../components/blocks/BlockRow';
import { ListGroup } from '../../components/list/ListGroup';
import { type StartRequest, singleBlockRequest } from '../../components/session/startRequests';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

interface LearnSectionProps {
  blocks: BlockInfo[];
  today: Day;
  onStart: (request: StartRequest) => void;
}

export function LearnSection({ blocks, today, onStart }: LearnSectionProps) {
  const t = useMessages();
  if (blocks.length === 0) return null;
  return (
    <Stack gap="xs">
      <Title order={4}>{t.today.learn.title}</Title>
      <ListGroup>
        {blocks.map((info) => (
          <BlockRow
            key={info.block.id}
            info={info}
            today={today}
            statusDetail="warnings"
            onClick={() => onStart(singleBlockRequest(info))}
          />
        ))}
      </ListGroup>
    </Stack>
  );
}
