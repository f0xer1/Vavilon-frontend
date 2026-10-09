import { EmptyState, Stack, Title } from '@mantine/core';
import { IconCalendarOff } from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { BlockRow } from '../../components/blocks/BlockRow';
import { DateDialog } from '../../components/dialogs/DateDialog';
import { ListGroup } from '../../components/list/ListGroup';
import { Page } from '../../components/page/Page';
import { useBlockInfos, useToday } from '../../db/hooks';
import { rescheduleBlock } from '../../db/progress';
import { useMessages } from '../../i18n/context';
import { type BlockInfo, scheduleGroups } from '../../lib/overview';
import { RescheduleButton } from './RescheduleButton';
import { WeekLoadChart } from './WeekLoadChart';

export function ScheduleScreen() {
  const t = useMessages();
  const navigate = useNavigate();
  const today = useToday();
  const infos = useBlockInfos();
  const [moving, setMoving] = useState<BlockInfo | null>(null);

  if (!infos) return null;
  const blocksWithItems = infos.filter((info) => info.itemCount > 0);

  return (
    <Page title={t.schedule.title}>
      {blocksWithItems.length === 0 ? (
        <EmptyState
          icon={<IconCalendarOff />}
          title={t.schedule.empty.title}
          description={t.schedule.empty.description}
        />
      ) : (
        <Stack gap="lg">
          <WeekLoadChart infos={blocksWithItems} today={today} />
          {scheduleGroups(blocksWithItems, today).map((group) => (
            <Stack key={group.key} gap="xs">
              <Title order={5} c={group.key === 'overdue' ? 'red' : undefined}>
                {t.schedule.groups[group.key]}
              </Title>
              <ListGroup>
                {group.blocks.map((info) => (
                  <BlockRow
                    key={info.block.id}
                    info={info}
                    today={today}
                    statusDetail="date"
                    onClick={() => navigate(`/library/blocks/${info.block.id}`)}
                    trailing={<RescheduleButton info={info} onClick={() => setMoving(info)} />}
                  />
                ))}
              </ListGroup>
            </Stack>
          ))}
        </Stack>
      )}

      <DateDialog
        opened={moving !== null}
        onClose={() => setMoving(null)}
        title={moving ? t.schedule.rescheduleTitle(moving.block.title) : ''}
        today={today}
        initial={moving?.progress.dueOn ?? null}
        onSave={(day) => {
          if (moving) void rescheduleBlock(moving.block.id, day, today);
          setMoving(null);
        }}
      />
    </Page>
  );
}
