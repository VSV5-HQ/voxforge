import { buildRouteJsonLd } from './structuredData';

export type RoutePath =
  | '/'
  | '/about'
  | '/how-it-works'
  | '/privacy-policy'
  | '/terms-of-service'
  | '/contact'
  | '/login'
  | '/register'
  | '/dashboard';

export interface RouteMeta {
  path: RoutePath;
  label: string;
  title: string;
  description: string;
  ogDescription?: string;
}

export const SITE_URL = 'https://voxforge-6an.pages.dev';

export const ROUTES: Record<RoutePath, RouteMeta> = {
  '/': {
    path: '/',
    label: 'Home',
    title: 'VoxForging – Online Voice Changer & Audio Studio',
    description:
      'Free online voice changer and browser-based audio editor. Apply 32 voice effects, shift pitch (-12 to +12 st), adjust speed, batch process, and export WAV or MP3 locally.',
    ogDescription: 'Forge Your Voice. Shape Your Sound.',
  },
  '/about': {
    path: '/about',
    label: 'About',
    title: 'About VoxForging – Browser-Based Audio Studio',
    description:
      'Learn about VoxForging, our privacy-first Web Audio API mission, who uses the online voice changer, and how local browser processing protects your recordings.',
  },
  '/how-it-works': {
    path: '/how-it-works',
    label: 'How It Works',
    title: 'How It Works – VoxForging Online Voice Changer Guide',
    description:
      'Step-by-step guide to importing MP3/WAV/OGG/M4A clips, recording your microphone, customizing 32 voice effects, shifting pitch and speed, A/B comparing, and exporting locally.',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy – VoxForging Online Voice Changer',
    description:
      'VoxForging processes all microphone recordings and audio files locally inside your browser. Zero audio uploads, transparent cookie disclosures, and private optional profiles.',
  },
  '/terms-of-service': {
    path: '/terms-of-service',
    label: 'Terms of Service',
    title: 'Terms of Service – VoxForging Online Voice Changer',
    description:
      'Read the VoxForging Terms of Service covering permitted creative use, prohibited impersonation, content ownership, and browser audio processing terms.',
  },
  '/contact': {
    path: '/contact',
    label: 'Contact Us',
    title: 'Contact Us – VoxForging Audio Support',
    description:
      'Have questions, voice effect suggestions, or browser audio feedback for VoxForging? Reach out via our contact form or direct support email.',
  },
  '/login': {
    path: '/login',
    label: 'Login',
    title: 'Login – VoxForging Account',
    description:
      'Sign in to your VoxForging account to access your personalized creator dashboard while keeping audio processing local to your browser.',
  },
  '/register': {
    path: '/register',
    label: 'Create Account',
    title: 'Create Account – VoxForging',
    description:
      'Create an optional free VoxForging account to manage your profile and access your creator dashboard.',
  },
  '/dashboard': {
    path: '/dashboard',
    label: 'Dashboard',
    title: 'Account Dashboard – VoxForging',
    description:
      'Manage your VoxForging account details, verify your email, and jump directly back into the Web Audio Voice Studio.',
  },
};

export const NAV_ITEMS: RouteMeta[] = [
  ROUTES['/'],
  ROUTES['/about'],
  ROUTES['/how-it-works'],
  ROUTES['/privacy-policy'],
  ROUTES['/terms-of-service'],
  ROUTES['/contact'],
];

export const PUBLIC_SITEMAP_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/how-it-works',
  '/privacy-policy',
  '/terms-of-service',
  '/contact',
];

export const PRIVATE_ROUTES: ReadonlySet<RoutePath> = new Set([
  '/login',
  '/register',
  '/dashboard',
]);

export function normalizePath(pathname: string): RoutePath {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/create-account' || cleaned === '/signup') {
    return '/register';
  }
  if (cleaned === '/about-us') {
    return '/about';
  }
  if (cleaned in ROUTES) {
    return cleaned as RoutePath;
  }
  return '/';
}

const ROUTE_JSONLD_ID = 'voxforging-route-jsonld';

export function applyPageSeo(path: RoutePath): void {
  const meta = ROUTES[path] ?? ROUTES['/'];
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = content;
  };

  const canonicalUrl = meta.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${meta.path}`;
  setMeta('meta[name="description"]', meta.description);
  setMeta('meta[property="og:site_name"]', 'VoxForging');
  setMeta('meta[property="og:type"]', 'website');
  setMeta('meta[property="og:title"]', meta.title);
  setMeta('meta[property="og:description"]', meta.ogDescription ?? meta.description);
  setMeta('meta[property="og:url"]', canonicalUrl);
  setMeta('meta[name="twitter:title"]', meta.title);
  setMeta('meta[name="twitter:description"]', meta.description);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  const existingRobots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (PRIVATE_ROUTES.has(meta.path)) {
    const robotsEl = existingRobots ?? document.createElement('meta');
    robotsEl.name = 'robots';
    robotsEl.content = 'noindex, nofollow';
    if (!existingRobots) {
      document.head.appendChild(robotsEl);
    }
  } else if (existingRobots) {
    existingRobots.remove();
  }

  const routeJsonLd = buildRouteJsonLd(SITE_URL, meta.path, ROUTES, PRIVATE_ROUTES);
  const existingLd = document.getElementById(ROUTE_JSONLD_ID);
  if (routeJsonLd) {
    const scriptEl =
      existingLd ??
      (() => {
        const s = document.createElement('script');
        s.id = ROUTE_JSONLD_ID;
        s.type = 'application/ld+json';
        document.head.appendChild(s);
        return s;
      })();
    scriptEl.textContent = JSON.stringify(routeJsonLd);
  } else if (existingLd) {
    existingLd.remove();
  }
}
