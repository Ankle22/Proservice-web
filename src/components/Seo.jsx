import { Helmet } from 'react-helmet-async';
import {
  SITE_NAME,
  SITE_TAGLINE,
  SITE_LOCALE,
  SITE_LANGUAGE,
  DEFAULT_OG_IMAGE,
  TWITTER_HANDLE,
  absoluteUrl,
} from '../seo/siteConfig';
import { FAQ_ITEMS } from '../constants/faq';
import { CONTACT_EMAIL, COUNTRY } from '../constants/locale';
import { getBreadcrumbItems } from '../seo/routesMeta';

function buildFaqLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

function buildOrganizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/images/proservice-icon.png'),
    description: SITE_TAGLINE,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: CONTACT_EMAIL,
      availableLanguage: 'French',
    },
    sameAs: [
      'https://www.facebook.com/proservice',
      'https://www.instagram.com/proservice',
      'https://www.linkedin.com/company/proservice',
    ],
  };
}

function buildWebSiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: absoluteUrl('/'),
    description: SITE_TAGLINE,
    inLanguage: SITE_LANGUAGE,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absoluteUrl('/recherche')}?service={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

function buildBreadcrumbLd(pathname) {
  const items = getBreadcrumbItems(pathname);
  if (items.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

function buildServiceLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: SITE_NAME,
    description:
      'Plateforme de mise en relation entre clients et professionnels de services à domicile.',
    provider: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: absoluteUrl('/'),
    },
    areaServed: {
      '@type': 'Country',
      name: COUNTRY,
    },
    serviceType: [
      'Plomberie',
      'Électricité',
      'Peinture',
      'Nettoyage',
      'Menuiserie',
      'Climatisation',
    ],
  };
}

export default function Seo({
  title,
  description,
  keywords,
  path = '/',
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  noindex = false,
  jsonLd,
}) {
  const canonical = absoluteUrl(path);
  const imageUrl = ogImage.startsWith('http') ? ogImage : absoluteUrl(ogImage);

  const structuredData = [];
  if (jsonLd === 'home') {
    structuredData.push(buildOrganizationLd(), buildWebSiteLd(), buildServiceLd());
  }
  if (jsonLd === 'breadcrumb') {
    const breadcrumb = buildBreadcrumbLd(path);
    if (breadcrumb) structuredData.push(breadcrumb);
  }
  if (jsonLd === 'faq') {
    structuredData.push(buildFaqLd());
    const breadcrumb = buildBreadcrumbLd(path);
    if (breadcrumb) structuredData.push(breadcrumb);
  }

  return (
    <Helmet>
      <html lang={SITE_LANGUAGE} />
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonical} />

      {noindex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large" />
      )}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={SITE_LOCALE} />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={`${SITE_NAME} — ${SITE_TAGLINE}`} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={TWITTER_HANDLE} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {structuredData.map((data) => (
        <script key={data['@type']} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}
    </Helmet>
  );
}
