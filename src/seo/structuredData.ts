import { VOXFORGING_FAQS, FaqItem } from './faqData';
import type { RouteMeta, RoutePath } from './routes';

export function buildBreadcrumbSchema(
  siteUrl: string,
  meta: RouteMeta
): Record<string, unknown> {
  const items: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${siteUrl}/`,
    },
  ];

  if (meta.path !== '/') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: meta.label,
      item: `${siteUrl}${meta.path}`,
    });
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export function buildFaqSchema(
  faqs: FaqItem[] = VOXFORGING_FAQS
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildRouteJsonLd(
  siteUrl: string,
  path: RoutePath,
  routes: Record<RoutePath, RouteMeta>,
  privateRoutes: ReadonlySet<RoutePath>
): Record<string, unknown> | null {
  if (privateRoutes.has(path)) {
    return null;
  }

  const meta = routes[path] ?? routes['/'];

  if (path === '/') {
    return buildFaqSchema(VOXFORGING_FAQS);
  }

  return buildBreadcrumbSchema(siteUrl, meta);
}
