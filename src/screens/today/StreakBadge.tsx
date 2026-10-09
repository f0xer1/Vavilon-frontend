import { Badge } from '@mantine/core';
import { IconFlame } from '@tabler/icons-react';
import { useStreak } from '../../db/hooks';

export function StreakBadge() {
  const streak = useStreak();
  if (streak === 0) return null;
  return (
    <Badge size="lg" variant="light" color="orange" leftSection={<IconFlame size={16} />}>
      {streak}
    </Badge>
  );
}
