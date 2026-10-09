import { Navigate, useParams, useSearchParams } from 'react-router';
import { Page } from '../../components/page/Page';
import { useBlock, useItem } from '../../db/hooks';
import type { ItemKind } from '../../db/types';
import { useMessages } from '../../i18n/context';
import { DeleteItemButton } from './DeleteItemButton';
import { ItemForm } from './ItemForm';

export function ItemEditorScreen() {
  const t = useMessages();
  const { blockId, itemId } = useParams();
  const [searchParams] = useSearchParams();
  const block = useBlock(blockId);
  const item = useItem(itemId);
  const editing = itemId !== undefined;

  if (block === null || (editing && item === null)) {
    return <Navigate to={blockId ? `/library/blocks/${blockId}` : '/library'} replace />;
  }
  if (!block || (editing && !item)) return null;

  const backTo = `/library/blocks/${block.id}`;
  const requestedKind: ItemKind = searchParams.get('kind') === 'note' ? 'note' : 'card';
  const kind = item?.kind ?? requestedKind;

  return (
    <Page
      title={item ? t.common.kinds[kind] : t.itemEditor.newTitle[kind]}
      backTo={backTo}
      actions={item && <DeleteItemButton item={item} backTo={backTo} />}
    >
      <ItemForm key={item?.id ?? 'new'} block={block} item={item ?? undefined} initialKind={kind} />
    </Page>
  );
}
