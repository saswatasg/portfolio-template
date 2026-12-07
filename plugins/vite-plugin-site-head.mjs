/**
 * Vite plugin: builds the static <head> of index.html from site.config.js.
 *
 * index.html contains a single `<!-- site-head -->` placeholder. This plugin
 * replaces it with the default title/description, Open Graph tags, favicon,
 * Person + WebSite JSON-LD and, only if configured, Google Tag Manager / GA4.
 * Per-page tags are then layered on by react-helmet-async and the prerender step.
 */
import staticSite from '../site.config.js';
import { defaultSeo as staticDefaultSeo } from '../src/content/seo.js';
import { resolvePalette, paletteCss } from '../src/lib/palettes.js';

// In dev, config edits (including the ones the /setup wizard writes) should show
// up without restarting Vite, so modules are re-read through the dev server.
let devServer = null;
let site = staticSite;
let defaultSeo = staticDefaultSeo;

async function refresh() {
  if (!devServer) return;
  site = (await devServer.ssrLoadModule('/site.config.js')).default;
  defaultSeo = (await devServer.ssrLoadModule('/src/content/seo.js')).defaultSeo;
}

const esc = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function faviconDataUri(colors) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='${colors.coral}'/><text x='50%' y='55%' dominant-baseline='central' text-anchor='middle' fill='${colors.ink}' font-family='sans-serif' font-weight='900' font-size='18'>${site.initial}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function jsonLd() {
  const sameAs = Object.values(site.social || {}).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${site.url}/#person`,
        name: site.name,
        jobTitle: site.role,
        url: `${site.url}/`,
        image: `${site.url}/og/default.png`,
        ...(sameAs.length ? { sameAs } : {}),
        ...(site.location?.city
          ? { address: { '@type': 'PostalAddress', addressLocality: site.location.city, addressCountry: site.location.countryCode } }
          : {}),
        description: site.description,
      },
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        url: `${site.url}/`,
        name: site.name,
        description: site.description,
        publisher: { '@id': `${site.url}/#person` },
        inLanguage: 'en-US',
      },
    ],
  };
}

function analyticsHead() {
  const { gtmId, ga4Id } = site.analytics || {};
  if (!gtmId && !ga4Id) return '';
  // Loaded after the page is idle so analytics never blocks first paint.
  return `
    <link rel="preconnect" href="https://www.googletagmanager.com" />
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      ${ga4Id ? `gtag('config', '${esc(ga4Id)}', { send_page_view: false });` : ''}
      window.addEventListener('load', function () {
        (window.requestIdleCallback || function (cb) { setTimeout(cb, 1); })(function () {
          ${gtmId ? `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${esc(gtmId)}');` : ''}
          ${ga4Id ? `var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${esc(ga4Id)}';document.head.appendChild(s);` : ''}
        });
      });
    </script>`;
}

function headHtml() {
  const colors = resolvePalette(site.theme);
  const favicon = faviconDataUri(colors);
  const ogImage = `${site.url}/og/default.png`;
  return `
    <link rel="icon" type="image/svg+xml" href="${favicon}" />
    <link rel="apple-touch-icon" href="${favicon}" />
    <meta name="theme-color" content="${esc(colors.canvas)}" />
    <style id="palette">${paletteCss(colors)}</style>

    <title>${esc(defaultSeo.title)}</title>
    <meta name="description" content="${esc(defaultSeo.description)}" />
    <link rel="canonical" href="${site.url}/" />
    <meta name="robots" content="index,follow" />

    <meta property="og:url" content="${site.url}/" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(site.name)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:title" content="${esc(defaultSeo.title)}" />
    <meta property="og:description" content="${esc(defaultSeo.description)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:image" content="${ogImage}" />
    <meta name="twitter:title" content="${esc(defaultSeo.title)}" />
    <meta name="twitter:description" content="${esc(defaultSeo.description)}" />

    <script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>
    ${analyticsHead()}`;
}

function analyticsBody() {
  const { gtmId } = site.analytics || {};
  if (!gtmId) return '';
  return `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${esc(gtmId)}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
}

export default function siteHeadPlugin() {
  return {
    name: 'site-head',
    configureServer(server) {
      devServer = server;
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        await refresh();
        return html.replace('<!-- site-head -->', headHtml()).replace('<!-- site-body -->', analyticsBody());
      },
    },
  };
}
