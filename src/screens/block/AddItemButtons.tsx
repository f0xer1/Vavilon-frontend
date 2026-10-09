import { Button, SimpleGrid } from '@mantine/core';
import { useNavigate } from 'react-router';

export function AddItemButtons({ blockId }: { blockId: string }) {
  const navigate = useNavigate();
  const blockPath = `/library/blocks/${blockId}`;
  const buttons = [
    { label: '+ Картка', path: `${blockPath}/items/new?kind=card` },
    { label: '+ Нотатка', path: `${blockPath}/items/new?kind=note` },
    { label: '+ Список', path: `${blockPath}/import` },
  ];
  return (
    <SimpleGrid cols={3} spacing="xs">
      {buttons.map(({ label, path }) => (
        <Button key={path} variant="default" size="sm" px={4} onClick={() => navigate(path)}>
          {label}
        </Button>
      ))}
    </SimpleGrid>
  );
}
