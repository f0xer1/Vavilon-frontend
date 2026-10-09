import { Button, FileButton, Group, Stack, Text, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconFileUpload } from '@tabler/icons-react';
import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { confirmProgressReset } from '../../components/dialogs/confirm';
import { Page } from '../../components/page/Page';
import { useBlock, useToday } from '../../db/hooks';
import { addItems } from '../../db/items';
import { isBlockScheduled } from '../../db/progress';
import type { Block } from '../../db/types';
import { languageName } from '../../lib/languages';
import { parseList } from '../../lib/listImport';
import { pluralize } from '../../lib/plural';
import { ImportPreview } from './ImportPreview';

const ACCEPTED_FILES = '.csv,.txt,.tsv,text/plain,text/csv';

function formatHint(block: Block): string {
  const front = languageName(block.frontLang);
  const back = languageName(block.backLang);
  return `One line per card: “${front} — ${back}”. Separator: dash, tab, “;” or comma (CSV).`;
}

export function ImportScreen() {
  const { blockId } = useParams();
  const block = useBlock(blockId);
  if (block === null) return <Navigate to="/library" replace />;
  if (!block) return null;
  return <ImportForm block={block} />;
}

function ImportForm({ block }: { block: Block }) {
  const navigate = useNavigate();
  const today = useToday();
  const [text, setText] = useState('');
  const [importing, setImporting] = useState(false);
  const parsed = useMemo(() => parseList(text), [text]);
  const backTo = `/library/blocks/${block.id}`;

  const loadFile = async (file: File | null) => {
    if (file) setText(await file.text());
  };

  const importRows = async () => {
    const needsConfirmation = await isBlockScheduled(block.id);
    if (needsConfirmation && !(await confirmProgressReset(block.title))) return;
    setImporting(true);
    const cards = parsed.rows.map(({ front, back }) => ({ kind: 'card' as const, front, back }));
    await addItems(block.id, cards, today);
    notifications.show({ message: `Added ${pluralize(cards.length, 'card')}` });
    navigate(backTo);
  };

  return (
    <Page title="Import list" backTo={backTo}>
      <Stack>
        <Text size="sm" c="dimmed">
          {formatHint(block)}
        </Text>
        <Textarea
          placeholder={'pies — dog\nkot — cat\nchleb — bread'}
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          autosize
          minRows={6}
          maxRows={14}
          autoCapitalize="none"
        />
        <Group>
          <FileButton onChange={(file) => void loadFile(file)} accept={ACCEPTED_FILES}>
            {(props) => (
              <Button variant="default" leftSection={<IconFileUpload size={18} />} {...props}>
                Choose file
              </Button>
            )}
          </FileButton>
        </Group>
        <ImportPreview rows={parsed.rows} skipped={parsed.skipped} />
        <Button
          size="lg"
          disabled={parsed.rows.length === 0}
          loading={importing}
          onClick={() => void importRows()}
        >
          {parsed.rows.length > 0 ? `Add ${pluralize(parsed.rows.length, 'card')}` : 'Add'}
        </Button>
      </Stack>
    </Page>
  );
}
