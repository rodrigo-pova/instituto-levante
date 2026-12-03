import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { routes } from '../src/i18n/routes';

const rootDir = resolve(__dirname, '..');
const distDir = resolve(rootDir, 'dist');

function routeToFilePath(pathname: string): string {
  const clean = pathname.replace(/^\/|\/$/g, '');
  if (!clean) return resolve(distDir, 'index.html');
  return resolve(distDir, clean, 'index.html');
}

describe('Production Build Verification (dist/)', () => {
  it('has generated all localized routes from the route map', () => {
    expect(
      existsSync(distDir),
      'Run npm run build before running dist tests',
    ).toBe(true);

    for (const [key, paths] of Object.entries(routes)) {
      const ptFile = routeToFilePath(paths['pt-br']);
      const enFile = routeToFilePath(paths.en);

      expect(
        existsSync(ptFile),
        `Missing build file for PT route [${key}]: ${ptFile}`,
      ).toBe(true);
      expect(
        existsSync(enFile),
        `Missing build file for EN route [${key}]: ${enFile}`,
      ).toBe(true);
    }
  });

  it('has generated 404 error pages', () => {
    const pt404 = resolve(distDir, '404.html');
    const en404 = resolve(distDir, 'en', '404', 'index.html');
    expect(existsSync(pt404)).toBe(true);
    expect(existsSync(en404)).toBe(true);
  });

  it('has built Sveltia CMS admin files with noindex and preserved Additions config', () => {
    const adminHtml = resolve(distDir, 'admin', 'index.html');
    const adminConfig = resolve(distDir, 'admin', 'config.yml');
    const sourceAdminConfig = resolve(rootDir, 'public', 'admin', 'config.yml');
    const robotsTxt = resolve(distDir, 'robots.txt');

    expect(existsSync(adminHtml)).toBe(true);
    expect(existsSync(adminConfig)).toBe(true);
    expect(existsSync(robotsTxt)).toBe(true);

    const htmlContent = readFileSync(adminHtml, 'utf-8');
    expect(htmlContent).toContain('noindex');
    expect(htmlContent).toContain('@sveltia/cms');

    const configContent = readFileSync(adminConfig, 'utf-8');
    const sourceConfigContent = readFileSync(sourceAdminConfig, 'utf-8');
    expect(configContent).toBe(sourceConfigContent);
    expect(configContent).toContain('auth_type: additions');

    const expectedSite = (
      process.env.SITE_URL || 'https://instituto-levante.pages.dev'
    ).replace(/\/+$/, '');
    const robotsContent = readFileSync(robotsTxt, 'utf-8');
    expect(robotsContent).toContain(
      `Sitemap: ${expectedSite}/sitemap-index.xml`,
    );
  });

  it('has copied Cloudflare Pages headers and redirects', () => {
    const headersPath = resolve(distDir, '_headers');
    const redirectsPath = resolve(distDir, '_redirects');

    expect(existsSync(headersPath)).toBe(true);
    expect(existsSync(redirectsPath)).toBe(true);

    const headers = readFileSync(headersPath, 'utf-8');
    expect(headers).toContain('X-Frame-Options: SAMEORIGIN');
    expect(headers).toContain('/admin/*');

    const redirects = readFileSync(redirectsPath, 'utf-8');
    expect(redirects).toContain('/team');
    expect(redirects).toContain('/en/team/');
  });

  it('has generated localized RSS feeds with valid items', () => {
    const ptRss = resolve(distDir, 'blog', 'rss.xml');
    const enRss = resolve(distDir, 'en', 'blog', 'rss.xml');

    expect(existsSync(ptRss)).toBe(true);
    expect(existsSync(enRss)).toBe(true);

    const ptXml = readFileSync(ptRss, 'utf-8');
    const enXml = readFileSync(enRss, 'utf-8');

    expect(ptXml).toContain('<rss version="2.0"');
    expect(ptXml).toContain('<title>');
    expect(ptXml).toContain('<item>');

    expect(enXml).toContain('<rss version="2.0"');
    expect(enXml).toContain('<title>');
    expect(enXml).toContain('<item>');
  });

  it('renders team page with alumni badges in both languages', () => {
    const ptTeamHtml = readFileSync(
      resolve(distDir, 'equipe', 'index.html'),
      'utf-8',
    );
    const enTeamHtml = readFileSync(
      resolve(distDir, 'en', 'team', 'index.html'),
      'utf-8',
    );

    expect(ptTeamHtml).toMatch(/Ex-alun/);
    expect(enTeamHtml).toMatch(/Alumni/);
  });

  it('renders inline PIX QR svg with real CNPJ key on donate pages', () => {
    const ptDonateHtml = readFileSync(
      resolve(distDir, 'doe', 'index.html'),
      'utf-8',
    );
    const enDonateHtml = readFileSync(
      resolve(distDir, 'en', 'donate', 'index.html'),
      'utf-8',
    );

    expect(ptDonateHtml).toContain('<svg');
    expect(ptDonateHtml).toMatch(/viewBox="0 0 \d+ \d+"/);
    expect(ptDonateHtml).toContain('42494296000194');
    expect(enDonateHtml).toContain('<svg');
    expect(enDonateHtml).toMatch(/viewBox="0 0 \d+ \d+"/);
    expect(enDonateHtml).toContain('42494296000194');
  });

  it('enforces 2026 content accuracy, privacy safeguards, and Option A navigation parity', () => {
    const ptHomeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
    const enHomeHtml = readFileSync(
      resolve(distDir, 'en', 'index.html'),
      'utf-8',
    );
    const ptPartnersHtml = readFileSync(
      resolve(distDir, 'parceiros', 'index.html'),
      'utf-8',
    );
    const enPartnersHtml = readFileSync(
      resolve(distDir, 'en', 'partners', 'index.html'),
      'utf-8',
    );
    const ptAboutHtml = readFileSync(
      resolve(distDir, 'sobre', 'index.html'),
      'utf-8',
    );
    const enAboutHtml = readFileSync(
      resolve(distDir, 'en', 'about', 'index.html'),
      'utf-8',
    );
    const ptContactHtml = readFileSync(
      resolve(distDir, 'contato', 'index.html'),
      'utf-8',
    );

    // Public-safe LIE credentials rendered, private ceiling & bank account omitted
    expect(ptPartnersHtml).toContain('71000.104803/2025-47');
    expect(ptPartnersHtml).toContain('2505042');
    expect(ptPartnersHtml).toContain('Contrapartidas e Entregas');
    expect(ptPartnersHtml).not.toContain('1.449.929');
    expect(ptPartnersHtml).not.toContain('38440-8');
    expect(ptPartnersHtml).not.toContain('midia-kit-instituto-levante.pdf');

    expect(enPartnersHtml).toContain('71000.104803/2025-47');
    expect(enPartnersHtml).not.toContain('1.449.929');
    expect(enPartnersHtml).not.toContain('38440-8');

    // Both Rio training hubs appear on About and Contact with updated Polo Guararapes details
    expect(ptAboutHtml).toContain('Leblon');
    expect(ptAboutHtml).toContain('Polo Guararapes');
    expect(ptAboutHtml).toContain('Conselheiro Lampréia, 581');
    expect(ptAboutHtml).toContain('16h30');
    expect(ptAboutHtml).toContain('abril de 2025');
    expect(enAboutHtml).toContain('Guararapes Hub');
    expect(enAboutHtml).not.toContain('Polo Guararapes');
    expect(enAboutHtml).toContain('Conselheiro Lampréia, 581');
    expect(enAboutHtml).toContain('4:30 PM');
    expect(enAboutHtml).toContain('April 2025');
    expect(ptContactHtml).toContain('Leblon');
    expect(ptContactHtml).toContain('Polo Guararapes');
    expect(ptContactHtml).toContain('Conselheiro Lampréia, 581');
    expect(ptContactHtml).toContain('16h30');

    // Option A nav parity: Participe/Get Involved & Parceiros/Partners appear in both desktop and mobile navs
    const ptMainNav = ptHomeHtml.match(
      /<nav aria-label="Principal"[\s\S]*?<\/nav>/,
    )?.[0];
    const ptMobileNav = ptHomeHtml.match(
      /<nav aria-label="Menu móvel"[\s\S]*?<\/nav>/,
    )?.[0];
    expect(ptMainNav).toBeDefined();
    expect(ptMobileNav).toBeDefined();
    expect(ptMainNav).toContain('Participe');
    expect(ptMobileNav).toContain('Participe');
    expect(ptMainNav).toContain('Parceiros');
    expect(ptMobileNav).toContain('Parceiros');
    expect(ptMainNav).not.toContain('Transparência');
    expect(ptMobileNav).not.toContain('Transparência');

    const enMainNav = enHomeHtml.match(
      /<nav aria-label="Main"[\s\S]*?<\/nav>/,
    )?.[0];
    const enMobileNav = enHomeHtml.match(
      /<nav aria-label="Mobile"[\s\S]*?<\/nav>/,
    )?.[0];
    expect(enMainNav).toContain('Get Involved');
    expect(enMobileNav).toContain('Get Involved');
    expect(enMainNav).toContain('Partners');
    expect(enMobileNav).toContain('Partners');
  });

  it('includes hreflang tags linking alternates on localized pages', () => {
    const ptHomeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
    expect(ptHomeHtml).toContain('hreflang="pt-BR"');
    expect(ptHomeHtml).toContain('hreflang="en-US"');
  });

  it('includes extracted scrapbook brand assets and sparse net texture', () => {
    expect(existsSync(resolve(distDir, 'uploads', 'levante-badge.svg'))).toBe(
      true,
    );
    expect(
      existsSync(resolve(distDir, 'uploads', 'levante-wordmark.svg')),
    ).toBe(true);
    expect(
      existsSync(resolve(distDir, 'uploads', 'volleyball-net-mask.png')),
    ).toBe(true);

    const ptHomeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
    const ptPartnersHtml = readFileSync(
      resolve(distDir, 'parceiros', 'index.html'),
      'utf-8',
    );
    const ptDonateHtml = readFileSync(
      resolve(distDir, 'doe', 'index.html'),
      'utf-8',
    );
    const ptTeamHtml = readFileSync(
      resolve(distDir, 'equipe', 'index.html'),
      'utf-8',
    );

    expect(ptHomeHtml).toContain('/uploads/levante-badge.svg');
    expect(ptHomeHtml).toContain('scrap-header');
    expect(ptHomeHtml).toContain('scrap-nav-link');
    expect(ptHomeHtml).toContain('bg-surface-warm');
    expect(ptHomeHtml).toContain('scrap-card');
    expect(ptHomeHtml).toContain('scrap-btn');

    // Perspective volleyball net texture used sparingly (Home & Partners only)
    expect(ptHomeHtml).toContain('scrap-net-mask');
    expect(ptPartnersHtml).toContain('scrap-net-mask');
    expect(ptDonateHtml).not.toContain('scrap-net-mask');
    expect(ptTeamHtml).not.toContain('scrap-net-mask');
  });

  it('optimizes CMS raster photos to WebP in dist/_astro and resolves valid og:image files', () => {
    const ptHomeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
    const ptTeamHtml = readFileSync(
      resolve(distDir, 'equipe', 'index.html'),
      'utf-8',
    );

    // Hero, blog cards, gallery, and team avatars render sharp-optimized /_astro/*.webp assets
    expect(ptHomeHtml).toMatch(
      /\/_astro\/hero-beach-volleyball\.[^"'\s]+\.webp/,
    );
    expect(ptTeamHtml).toMatch(/\/_astro\/team-carol-solberg\.[^"'\s]+\.webp/);

    // Verify og:image points to an existing built JPEG file in dist/_astro/
    const ogMatch = ptHomeHtml.match(
      /<meta property="og:image" content="https?:\/\/[^/]+(\/_astro\/[^"]+\.jpg)"/,
    );
    expect(ogMatch).not.toBeNull();
    const ogRelPath = ogMatch![1].replace(/^\//, '');
    expect(existsSync(resolve(distDir, ogRelPath))).toBe(true);
  });

  it('computes years active at build time on localized home pages', () => {
    const ptHomeHtml = readFileSync(resolve(distDir, 'index.html'), 'utf-8');
    const enHomeHtml = readFileSync(
      resolve(distDir, 'en', 'index.html'),
      'utf-8',
    );
    const expectedYears = Math.max(1, new Date().getFullYear() - 2021);

    expect(ptHomeHtml).toContain(`${expectedYears} anos`);
    expect(ptHomeHtml).toContain('Fundado em 2021 por Carol Solberg');
    expect(ptHomeHtml).not.toContain('{{years}}');
    expect(ptHomeHtml).not.toContain('{{foundedYear}}');

    expect(enHomeHtml).toContain(`${expectedYears} years`);
    expect(enHomeHtml).toContain('Founded in 2021 by Carol Solberg');
    expect(enHomeHtml).not.toContain('{{years}}');
    expect(enHomeHtml).not.toContain('{{foundedYear}}');
  });
});
