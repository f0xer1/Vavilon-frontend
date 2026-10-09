import { useMeta } from '../../../../db/hooks';
import { setMeta } from '../../../../db/meta';

export function useSwipeHint() {
  const seen = useMeta('swipeHintSeen');
  return {
    visible: !seen.loading && seen.value !== true,
    dismiss: () => void setMeta('swipeHintSeen', true),
  };
}
