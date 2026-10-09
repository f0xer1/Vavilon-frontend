import { useLiveQuery } from 'dexie-react-hooks';
import { database } from '../../db/database';
import { readActiveSession } from '../../db/sessions';
import { type Block, type Item, isAlive } from '../../db/types';
import type { Day } from '../../lib/day';
import type { Session } from '../../lib/session';

export interface ActiveSession {
  session: Session;
  items: Map<string, Item>;
  blocks: Map<string, Block>;
}

async function loadActiveSession(today: Day): Promise<ActiveSession | null> {
  const session = await readActiveSession(today);
  if (!session) return null;
  const itemIds = [...new Set(session.segments.flatMap((segment) => segment.itemIds))];
  const items = (await database.items.bulkGet(itemIds)).filter(isAlive);
  const blockIds = [...new Set(items.map((item) => item.blockId))];
  const blocks = (await database.blocks.bulkGet(blockIds)).filter(
    (block): block is Block => block !== undefined,
  );
  return {
    session,
    items: new Map(items.map((item) => [item.id, item])),
    blocks: new Map(blocks.map((block) => [block.id, block])),
  };
}

export function useActiveSession(today: Day): ActiveSession | null | undefined {
  return useLiveQuery(() => loadActiveSession(today), [today]);
}
