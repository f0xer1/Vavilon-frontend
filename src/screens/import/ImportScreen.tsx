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
import { useMessages } from '../../i18n/context';
import type { Messages } from '../../i18n/messages';
import { parseList } from '../../lib/listImport';
import { ImportPreview } from './ImportPreview';

const ACCEPTED_FILES = '.csv,.txt,.tsv,text/plain,text/csv';

function formatHint(t: Messages, block: Block): string {
  return t.importList.hint(
    t.format.languageName(block.frontLang),
    t.format.languageName(block.backLang),
  );
}

export function ImportScreen() {
  const { blockId } = useParams();
  const block = useBlock(blockId);
  if (block === null) return <Navigate to="/library" replace />;
  if (!block) return null;
  return <ImportForm block={block} />;
}

function ImportForm({ block }: { block: Block }) {
  const t = useMessages();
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
    if (needsConfirmation && !(await confirmProgressReset(t, block.title))) return;
    setImporting(true);
    const cards = parsed.rows.map(({ front, back }) => ({ kind: 'card' as const, front, back }));
    await addItems(block.id, cards, today);
    notifications.show({ message: t.importList.addedCards(cards.length) });
    navigate(backTo);
  };

  return (
    <Page title={t.importList.title} backTo={backTo}>
      <Stack>
        <Text size="sm" c="dimmed">
          {formatHint(t, block)}
        </Text>
        <Textarea
          placeholder={t.importList.placeholder}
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
                {t.importList.chooseFile}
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
          {parsed.rows.length > 0
            ? t.importList.addCards(parsed.rows.length)
            : t.common.actions.add}
        </Button>
      </Stack>
    </Page>
  );
}
