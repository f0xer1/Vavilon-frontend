import { Alert, Card, Table, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';
import type { ImportedRow, SkippedLine } from '../../lib/listImport';

const PREVIEW_ROW_LIMIT = 20;
const SKIPPED_LINE_LIMIT = 5;

export function ImportPreview({ rows, skipped }: { rows: ImportedRow[]; skipped: SkippedLine[] }) {
  const t = useMessages();
  return (
    <>
      {skipped.length > 0 && (
        <Alert color="orange" title={t.importList.skippedLines(skipped.length)}>
          {skipped.slice(0, SKIPPED_LINE_LIMIT).map((line) => (
            <Text key={line.line} size="sm" truncate>
              {line.text}
            </Text>
          ))}
        </Alert>
      )}
      {rows.length > 0 && (
        <Card padding={0}>
          <Table horizontalSpacing="md" verticalSpacing="xs">
            <Table.Tbody>
              {rows.slice(0, PREVIEW_ROW_LIMIT).map((row) => (
                <Table.Tr key={row.line}>
                  <Table.Td>{row.front}</Table.Td>
                  <Table.Td c="dimmed">{row.back}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
          {rows.length > PREVIEW_ROW_LIMIT && (
            <Text size="sm" c="dimmed" p="xs" ta="center">
              {t.importList.moreRows(rows.length - PREVIEW_ROW_LIMIT)}
            </Text>
          )}
        </Card>
      )}
    </>
  );
}
