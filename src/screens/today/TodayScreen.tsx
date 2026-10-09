import { Stack } from '@mantine/core';
import { useState } from 'react';
import { Page } from '../../components/page/Page';
import { StartSessionDrawer } from '../../components/session/StartSessionDrawer';
import type { StartRequest } from '../../components/session/startRequests';
import { useBlockInfos, useDueReminders, useToday } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { blocksToLearn, blocksToReview } from '../../lib/overview';
import { AllDoneState } from './AllDoneState';
import { ContinueSessionButton } from './ContinueSessionButton';
import { LearnSection } from './LearnSection';
import { RemindersSection } from './RemindersSection';
import { ReviewSection } from './ReviewSection';
import { StreakBadge } from './StreakBadge';

export function TodayScreen() {
  const t = useMessages();
  const today = useToday();
  const infos = useBlockInfos();
  const reminders = useDueReminders();
  const [request, setRequest] = useState<StartRequest | null>(null);

  if (!infos || !reminders) return null;

  const toReview = blocksToReview(infos);
  const toLearn = blocksToLearn(infos);
  const hasReminders = reminders.items.length > 0 || reminders.courses.length > 0;
  const nothingToDo = toReview.length === 0 && toLearn.length === 0 && !hasReminders;

  return (
    <Page title={t.today.title} actions={<StreakBadge />}>
      <Stack gap="lg">
        <ContinueSessionButton today={today} />
        <ReviewSection blocks={toReview} today={today} onStart={setRequest} />
        <LearnSection blocks={toLearn} today={today} onStart={setRequest} />
        <RemindersSection reminders={reminders} infos={infos} onStart={setRequest} />
        {nothingToDo && <AllDoneState infos={infos} today={today} />}
      </Stack>
      <StartSessionDrawer request={request} onClose={() => setRequest(null)} />
    </Page>
  );
}
