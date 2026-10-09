import { EmptyState, Stack } from '@mantine/core';
import { IconChartBarOff } from '@tabler/icons-react';
import { useMemo } from 'react';
import { Page } from '../../components/page/Page';
import { useBlockInfos, useProgressRecords, useSettings, useToday } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { blocksToReview, streaks } from '../../lib/overview';
import {
  activityByDay,
  masteredByWeek,
  reviewSummary,
  stepDistribution,
  totalSetBack,
} from '../../lib/stats';
import { ActivityCard } from './ActivityCard';
import { BlocksCard } from './BlocksCard';
import { StreakCard } from './StreakCard';

export function ProgressScreen() {
  const t = useMessages();
  const today = useToday();
  const settings = useSettings();
  const records = useProgressRecords();
  const infos = useBlockInfos();

  const stats = useMemo(() => {
    if (!records || !infos) return undefined;
    const summary = reviewSummary(records.events);
    const activity = activityByDay(records.events);
    return {
      summary,
      activity,
      streaks: streaks({ ...records, today, dayStartHour: settings.dayStartHour }),
      counts: stepDistribution(
        infos.filter((info) => info.itemCount > 0).map((info) => info.progress.stage),
        settings,
      ),
      setBack: totalSetBack(activity),
      history: masteredByWeek({ ...records, today, settings }),
      atRisk: !activity.has(today) && blocksToReview(infos).length > 0,
    };
  }, [records, infos, today, settings]);

  if (!stats) return null;

  return (
    <Page title={t.progress.title}>
      {stats.summary.firstDay === null ? (
        <EmptyState
          icon={<IconChartBarOff />}
          title={t.progress.empty.title}
          description={t.progress.empty.description}
        />
      ) : (
        <Stack gap="md">
          <StreakCard
            streaks={stats.streaks}
            summary={stats.summary}
            atRisk={stats.atRisk}
            firstDay={stats.summary.firstDay}
            today={today}
          />
          <ActivityCard
            activity={stats.activity}
            setBack={stats.setBack}
            onTimePct={stats.summary.onTimePct}
            firstDay={stats.summary.firstDay}
            today={today}
          />
          <BlocksCard counts={stats.counts} history={stats.history} settings={settings} />
        </Stack>
      )}
    </Page>
  );
}
