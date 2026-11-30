// Only allow search engine indexing on main branch production builds
export const shouldIndex =
  !process.env.CF_PAGES_BRANCH || process.env.CF_PAGES_BRANCH === 'main';

// Resolved public base URL driven by the SITE_URL environment variable
export const siteUrl = (
  import.meta.env.SITE ||
  process.env.SITE_URL ||
  process.env.CF_PAGES_URL ||
  'https://instituto-levante.pages.dev'
).replace(/\/+$/, '');
