import { Button, SimpleGrid } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { useMessages } from '../../i18n/context';

export function AddItemButtons({ blockId }: { blockId: string }) {
  const navigate = useNavigate();
  const t = useMessages();
  const blockPath = `/library/blocks/${blockId}`;
  const buttons = [
    { label: t.block.addButtons.card, path: `${blockPath}/items/new?kind=card` },
    { label: t.block.addButtons.note, path: `${blockPath}/items/new?kind=note` },
    { label: t.block.addButtons.list, path: `${blockPath}/import` },
  ];
  return (
    <SimpleGrid cols={3} spacing="xs">
      {buttons.map(({ label, path }) => (
        <Button
          key={path}
          variant="default"
          size="sm"
          px="xxs"
          leftSection={<IconPlus size={16} />}
          onClick={() => navigate(path)}
        >
          {label}
        </Button>
      ))}
    </SimpleGrid>
  );
}
