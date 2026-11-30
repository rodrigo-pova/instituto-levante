// @ts-check
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

const fallbackSiteUrl = 'https://instituto-levante.pages.dev';
const isProdBranch =
  !process.env.CF_PAGES_BRANCH || process.env.CF_PAGES_BRANCH === 'main';
const site = (
  process.env.SITE_URL ||
  (isProdBranch ? fallbackSiteUrl : process.env.CF_PAGES_URL) ||
  fallbackSiteUrl
).replace(/\/+$/, '');

/**
 * Keeps dist/admin/config.yml `base_url` in sync with SITE_URL at build time
 * so switching domains only requires updating the SITE_URL environment variable.
 * @returns {import('astro').AstroIntegration}
 */
function syncAdminBaseUrl() {
  return {
    name: 'sync-admin-base-url',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const configPath = resolve(fileURLToPath(dir), 'admin', 'config.yml');
        if (!existsSync(configPath)) return;
        const raw = readFileSync(configPath, 'utf-8');
        const updated = raw.replace(/^(\s*base_url:\s*).*$/m, `$1${site}`);
        if (updated !== raw) {
          writeFileSync(configPath, updated, 'utf-8');
        }
      },
    },
  };
}

export default defineConfig({
  site,
  trailingSlash: 'always',
  i18n: {
    locales: ['pt-br', 'en'],
    defaultLocale: 'pt-br',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/admin/') &&
        !page.includes('/obrigado/') &&
        !page.includes('/thank-you/'),
      i18n: {
        defaultLocale: 'pt-br',
        locales: { 'pt-br': 'pt-BR', en: 'en-US' },
      },
    }),
    syncAdminBaseUrl(),
  ],
  vite: { plugins: [tailwindcss()] },
});
