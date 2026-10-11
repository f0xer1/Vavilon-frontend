import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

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
          navigateFallback: '/index.html',
          cleanupOutdatedCaches: true,
        },
      }),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: { groups: [{ name: vendorChunkFor, test: /node_modules/ }] },
        },
      },
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    },
  };
});
