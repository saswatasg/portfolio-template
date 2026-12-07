import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import site from '@site';
import { defaultSeo, pageSeo } from '@/content/seo';

/**
 * Per-page <head> tags. Title and description fall back to src/content/seo.js.
 * Pass `article` for case studies to emit Article + BreadcrumbList JSON-LD.
 */
const PageMeta = ({ title, description, noindex = false, image, article = false }) => {
  const { pathname } = useLocation();
  const cleanPath = pathname === '/' ? '' : pathname.replace(/\/+$/, '');
  const base = pageSeo[cleanPath || '/'] || defaultSeo;
  const finalTitle = title || base.title;
  const finalDescription = description || base.description;

  const finalUrl = `${site.url}${cleanPath || '/'}`;
  const ogImage = image || `${site.url}/og/default.png`;
  const ogAlt = `${site.name}: ${site.role}`;

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      <link rel="canonical" href={finalUrl} />
      <link rel="alternate" href={finalUrl} hrefLang="en" />
      <link rel="alternate" href={finalUrl} hrefLang="x-default" />
      <link rel="alternate" type="application/rss+xml" title={`${site.name}: Blog`} href={`${site.url}/feed.xml`} />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:url" content={finalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={ogAlt} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={site.name} />
      <meta property="og:locale" content="en_US" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={ogAlt} />
      {site.twitterHandle && <meta name="twitter:site" content={site.twitterHandle} />}
      {site.twitterHandle && <meta name="twitter:creator" content={site.twitterHandle} />}

      {article && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: finalTitle,
            description: finalDescription,
            image: [ogImage],
            author: { '@type': 'Person', '@id': `${site.url}/#person`, name: site.name },
            publisher: { '@type': 'Person', '@id': `${site.url}/#person`, name: site.name },
            mainEntityOfPage: { '@type': 'WebPage', '@id': finalUrl },
          })}
        </script>
      )}
      {article && (
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
              { '@type': 'ListItem', position: 2, name: 'Work', item: `${site.url}/work` },
              { '@type': 'ListItem', position: 3, name: finalTitle, item: finalUrl },
            ],
          })}
        </script>
      )}
    </Helmet>
  );
};

export default PageMeta;
