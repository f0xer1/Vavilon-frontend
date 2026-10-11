import { useEffect, useEffectEvent, useState } from 'react';
import { failureOf, type LookupFailure } from './lookup';

export type LookupState<T> =
  | { status: 'loading' }
  | { status: 'done'; result: T }
  | { status: 'failed'; reason: LookupFailure };

const LOADING = { status: 'loading' } as const;

export function useLookup<T>(key: string, load: () => Promise<T>): LookupState<T> {
  const [state, setState] = useState<{ key: string; value: LookupState<T> }>({
    key,
    value: LOADING,
  });
  const run = useEffectEvent(load);

  useEffect(() => {
    let current = true;
    run().then(
      (result) => {
        if (current) setState({ key, value: { status: 'done', result } });
      },
      (error: unknown) => {
        if (current) setState({ key, value: { status: 'failed', reason: failureOf(error) } });
      },
    );
    return () => {
      current = false;
    };
  }, [key]);

  return state.key === key ? state.value : LOADING;
}
