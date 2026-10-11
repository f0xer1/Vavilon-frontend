import type { z } from 'zod';
import { database } from '../db/database';
import { getMeta } from '../db/meta';
import {
  ApiError,
  api,
  type LookupRequest,
  type SentenceInfo,
  sentenceInfoSchema,
  type WordInfo,
  wordInfoSchema,
} from '../sync/api';

export type LookupFailure = 'signedOut' | 'offline' | 'limit' | 'unavailable';

export class LookupError extends Error {
  constructor(readonly reason: LookupFailure) {
    super(`Lookup failed: ${reason}`);
    this.name = 'LookupError';
  }
}

export function failureOf(error: unknown): LookupFailure {
  if (error instanceof LookupError) return error.reason;
  if (!(error instanceof ApiError)) return 'unavailable';
  if (error.isNetworkError) return 'offline';
  if (error.isUnauthorized) return 'signedOut';
  return error.status === 429 ? 'limit' : 'unavailable';
}

export function lookupKey({ lang, target, sentence, word }: LookupRequest): string {
  return JSON.stringify([lang, target, sentence, word?.start ?? null, word?.text ?? null]);
}

async function cachedLookup<T>(
  request: LookupRequest,
  schema: z.ZodType<T>,
  ask: (token: string) => Promise<T>,
): Promise<T> {
  const key = lookupKey(request);
  const saved = schema.safeParse((await database.lookups.get(key))?.result);
  if (saved.success) return saved.data;

  const auth = await getMeta('auth');
  if (!auth) throw new LookupError('signedOut');
  try {
    const result = await ask(auth.token);
    await database.lookups.put({ key, result, savedAt: Date.now() });
    return result;
  } catch (error) {
    throw new LookupError(failureOf(error));
  }
}

export function lookupWord(request: LookupRequest): Promise<WordInfo> {
  return cachedLookup(request, wordInfoSchema, (token) => api.lookupWord(token, request));
}

export function lookupSentence(request: LookupRequest): Promise<SentenceInfo> {
  return cachedLookup(request, sentenceInfoSchema, (token) => api.lookupSentence(token, request));
}
