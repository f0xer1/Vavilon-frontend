import { Stack } from '@mantine/core';
import type { ReactNode } from 'react';
import { useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/messages';
import type { Day } from '../../lib/day';
import type { BlockInfo } from '../../lib/overview';
import { ListRow } from '../list/ListRow';
import { BlockStatus, type BlockStatusDetail } from './BlockStatus';
import { StageDots } from './StageDots';

interface BlockRowProps {
  info: BlockInfo;
  today: Day;
  onClick: () => void;
  showCourse?: boolean;
  statusDetail?: BlockStatusDetail;
  trailing?: ReactNode;
}

function blockDetails(t: Messages, info: BlockInfo, showCourse: boolean): string {
  return [
    showCourse ? info.course?.title : undefined,
    t.common.counts.items(info.itemCount),
    info.lastFirstTryPct === null ? undefined : `${info.lastFirstTryPct}%`,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function BlockRow({
  info,
  today,
  onClick,
  showCourse = true,
  statusDetail,
  trailing,
}: BlockRowProps) {
  const t = useMessages();
  return (
    <ListRow
      title={info.block.title}
      details={blockDetails(t, info, showCourse)}
      aside={
        <Stack gap="xxs" align="flex-end">
          <BlockStatus info={info} today={today} detail={statusDetail} />
          <StageDots stage={info.progress.stage} />
        </Stack>
      }
      trailing={trailing}
      onClick={onClick}
    />
  );
}
