import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { IconPlayerPlay } from '@tabler/icons-react';
import { BlockRow } from '../../components/blocks/BlockRow';
import { ListGroup } from '../../components/list/ListGroup';
import {
  reviewAllRequest,
  type StartRequest,
  singleBlockRequest,
} from '../../components/session/startRequests';
import { useMessages } from '../../i18n/context';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';

interface ReviewSectionProps {
  blocks: BlockInfo[];
  today: Day;
  onStart: (request: StartRequest) => void;
}

export function ReviewSection({ blocks, today, onStart }: ReviewSectionProps) {
  const t = useMessages();
  if (blocks.length === 0) return null;
  const itemCount = blocks.reduce((total, info) => total + info.itemCount, 0);
  return (
    <Stack gap="xs">
      <Group justify="space-between" align="baseline">
        <Title order={4}>{t.today.review.title}</Title>
        <Text c="dimmed" size="sm">
          {t.common.counts.blocks(blocks.length)} · {t.common.counts.items(itemCount)}
        </Text>
      </Group>
      <Button
        size="lg"
        leftSection={<IconPlayerPlay size={20} />}
        onClick={() => onStart(reviewAllRequest(t, blocks))}
      >
        {t.today.review.startAll}
      </Button>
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
