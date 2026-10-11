import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { parseChapter, wordCount } from './src/reading/chapter.ts';

const LOCAL_API_URL = 'http://localhost:8787';

const VENDOR_CHUNKS: { chunk: string; matches: (pkg: string) => boolean }[] = [
  {
    chunk: 'react',
    matches: (pkg) => ['react', 'react-dom', 'scheduler', 'react-router'].includes(pkg),
  },
  {
    chunk: 'mantine',
    matches: (pkg) =>
      ['@mantine/', '@floating-ui/', '@tabler/'].some((scope) => pkg.startsWith(scope)),
  },
  {
    chunk: 'markdown',
    matches: (pkg) =>
      pkg === 'react-markdown' ||
      pkg === 'unified' ||
      ['micromark', 'mdast-', 'hast-', 'unist-', 'vfile'].some((prefix) => pkg.startsWith(prefix)),
  },
];

function packageNameOf(moduleId: string): string | null {
  const match = /node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(moduleId.replaceAll('\\', '/'));
  return match?.[1] ?? null;
}

function vendorChunkFor(moduleId: string): string | null {
  const pkg = packageNameOf(moduleId);
  if (!pkg) return null;
  return VENDOR_CHUNKS.find(({ matches }) => matches(pkg))?.chunk ?? 'vendor';
}

function contentSecurityPolicy(apiUrl: string): string {
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${new URL(apiUrl).origin}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

function contentSecurityPolicyMetaTag(apiUrl: string): Plugin {
  const charsetTag = '<meta charset="UTF-8" />';
  const cspTag = `<meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy(apiUrl)}" />`;
  return {
    name: 'vavilon-csp-meta-tag',
    apply: 'build',
    transformIndexHtml: (html) => html.replace(charsetTag, `${charsetTag}\n    ${cspTag}`),
  };
}

const BOOKS_DIR = resolve('src/reading/books');
const BOOK_INDEX_ID = 'virtual:book-index';
const RESOLVED_BOOK_INDEX_ID = `\0${BOOK_INDEX_ID}`;
const BOOK_CHUNK_DIR = 'assets/books/';

function readBookIndex(watch: (file: string) => void) {
  const folders = readdirSync(BOOKS_DIR, { withFileTypes: true }).filter((entry) =>
    entry.isDirectory(),
  );
  return folders.map(({ name: id }) => {
    const folder = join(BOOKS_DIR, id);
    const metaFile = join(folder, 'book.json');
    watch(metaFile);
    const meta = JSON.parse(readFileSync(metaFile, 'utf8')) as { verse?: boolean };
    const chapters = readdirSync(folder)
      .filter((file) => file.endsWith('.md'))
      .sort()
      .map((file) => {
        watch(join(folder, file));
        const chapterId = file.replace(/\.md$/, '');
        const chapter = parseChapter(chapterId, readFileSync(join(folder, file), 'utf8'), {
          verse: meta.verse === true,
        });
        return { id: chapterId, title: chapter.title, words: wordCount(chapter) };
      });
    return { id, meta, chapters };
  });
}

function bookIndex(): Plugin {
  return {
    name: 'vavilon-book-index',
    resolveId: (id) => (id === BOOK_INDEX_ID ? RESOLVED_BOOK_INDEX_ID : null),
    load(id) {
      if (id !== RESOLVED_BOOK_INDEX_ID) return null;
      const books = readBookIndex((file) => this.addWatchFile(file));
      return `export default ${JSON.stringify(books)};`;
    },
  };
}

const isBookChunk = (moduleIds: readonly string[]) =>
  moduleIds.some((id) => id.replaceAll('\\', '/').includes('/src/reading/books/'));

function resolveApiUrl(mode: string): string {
  const { VITE_API_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  if (VITE_API_URL) return VITE_API_URL;
  if (mode === 'production') throw new Error('VITE_API_URL is required for production builds');
  return LOCAL_API_URL;
}

export default defineConfig(({ mode }) => {
  const apiUrl = resolveApiUrl(mode);
  return {
    plugins: [
      react(),
      bookIndex(),
      contentSecurityPolicyMetaTag(apiUrl),
      VitePWA({
        registerType: 'prompt',
        pwaAssets: { config: true, overrideManifestIcons: true },
        manifest: {
          name: 'Vavilon',
          short_name: 'Vavilon',
          description: 'Flashcards, notes and spaced repetition',
          lang: 'en',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          theme_color: '#0d0d0d',
          background_color: '#0d0d0d',
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
          globIgnores: [`${BOOK_CHUNK_DIR}**`],
          navigateFallback: '/index.html',
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/assets/books/'),
              handler: 'CacheFirst',
              options: { cacheName: 'book-chapters', expiration: { maxEntries: 1000 } },
            },
          ],
        },
      }),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: vendorChunkFor, test: /node_modules/ }] },
          chunkFileNames: (chunk) =>
            isBookChunk(chunk.moduleIds)
              ? `${BOOK_CHUNK_DIR}[name]-[hash].js`
              : 'assets/[name]-[hash].js',
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    },
  };
});
