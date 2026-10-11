import { z } from 'zod';
import { COLLECTIONS } from '../db/types';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8787').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`API ${status}: ${code}`);
    this.name = 'ApiError';
  }

  static network(): ApiError {
    return new ApiError(0, 'network');
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export const syncRecordSchema = z.object({
  collection: z.enum(COLLECTIONS),
  id: z.string().min(1).max(64),
  updatedAt: z.number().int(),
  deletedAt: z.number().int().nullable(),
  data: z.record(z.string(), z.unknown()),
});

export type SyncRecord = z.infer<typeof syncRecordSchema>;

const syncResponseSchema = z.object({
  cursor: z.string().nullable(),
  changes: z.array(syncRecordSchema),
  hasMore: z.boolean(),
});

export type SyncResponse = z.infer<typeof syncResponseSchema>;

export interface SyncRequest {
  cursor: string | null;
  changes: SyncRecord[];
}

export const wordInfoSchema = z.object({
  lemma: z.string(),
  lemmaTranslation: z.string(),
  inContext: z.string(),
  grammar: z.string(),
  phrase: z.string(),
  phraseTranslation: z.string(),
});

export const sentenceInfoSchema = z.object({ translation: z.string() });

export type WordInfo = z.infer<typeof wordInfoSchema>;
export type SentenceInfo = z.infer<typeof sentenceInfoSchema>;

export interface LookupRequest {
  lang: string;
  target: string;
  sentence: string;
  word: { text: string; start: number } | null;
}

const loginResponseSchema = z.object({ token: z.string().min(1), username: z.string() });

const emptyResponseSchema = z.unknown();

interface RequestOptions {
  token?: string;
  body?: unknown;
}

function headersFor({ token, body }: RequestOptions): Record<string, string> {
  return {
    ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function post(path: string, options: RequestOptions): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: headersFor(options),
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: 'no-store',
      credentials: 'omit',
    });
  } catch {
    throw ApiError.network();
  }
}

async function errorFrom(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  const code = typeof body?.error === 'string' ? body.error : 'unknown';
  return new ApiError(response.status, code);
}

async function postJson<T>(
  path: string,
  options: RequestOptions,
  schema: z.ZodType<T>,
): Promise<T> {
  const response = await post(path, options);
  if (!response.ok) throw await errorFrom(response);
  if (response.status === 204) return schema.parse(undefined);
  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new ApiError(response.status, 'bad_response');
  return parsed.data;
}

export const api = {
  login: (username: string, password: string) =>
    postJson('/api/auth/login', { body: { username, password } }, loginResponseSchema),
  logout: (token: string) => postJson('/api/auth/logout', { token }, emptyResponseSchema),
  logoutEverywhere: (token: string) =>
    postJson('/api/auth/logout-all', { token }, emptyResponseSchema),
  sync: (token: string, body: SyncRequest) =>
    postJson('/api/sync', { token, body }, syncResponseSchema),
  lookupWord: (token: string, body: LookupRequest) =>
    postJson('/api/lookup', { token, body }, wordInfoSchema),
  lookupSentence: (token: string, body: LookupRequest) =>
    postJson('/api/lookup', { token, body }, sentenceInfoSchema),
};
