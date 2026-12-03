export type RoutePath =
  | '/'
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
      'Transform your voice with VoxForging. Explore 32 creative voice effects, pitch shifting, audio processing and WAV exports in a browser-based audio studio.',
    ogDescription: 'Forge Your Voice. Shape Your Sound.',
  },
  '/how-it-works': {
    path: '/how-it-works',
    label: 'How It Works',
    title: 'How It Works – VoxForging Online Voice Changer',
    description:
      'Learn how VoxForging transforms audio locally in your browser using the Web Audio API, WSOLA pitch shifting, 32 voice presets, and instant WAV export.',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy – VoxForging Local Audio Studio',
    description:
      'VoxForging processes all microphone recordings and audio files locally inside your browser. Zero audio uploads and secure account profile protection.',
  },
  '/terms-of-service': {
    path: '/terms-of-service',
    label: 'Terms of Service',
    title: 'Terms of Service – VoxForging Online Voice Changer',
    description:
      'Read the VoxForging Terms of Service covering acceptable use, intellectual property, browser audio processing, and user account terms.',
  },
  '/contact': {
    path: '/contact',
    label: 'Contact Us',
    title: 'Contact Us – VoxForging Audio Support',
    description:
      'Have questions, feedback, or feature requests for VoxForging? Reach out through the online contact form or support email.',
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
      'Create a free VoxForging account to manage your profile and access your personalized audio studio dashboard.',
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
  ROUTES['/how-it-works'],
  ROUTES['/privacy-policy'],
  ROUTES['/terms-of-service'],
  ROUTES['/contact'],
];

export const PUBLIC_SITEMAP_ROUTES: RoutePath[] = [
  '/',
  '/how-it-works',
  '/privacy-policy',
  '/terms-of-service',
  '/contact',
];

const PRIVATE_ROUTES: ReadonlySet<RoutePath> = new Set([
  '/login',
  '/register',
  '/dashboard',
]);

export function normalizePath(pathname: string): RoutePath {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/create-account' || cleaned === '/signup') {
    return '/register';
  }
  if (cleaned in ROUTES) {
    return cleaned as RoutePath;
  }
  return '/';
}

export function applyPageSeo(path: RoutePath): void {
  const meta = ROUTES[path] ?? ROUTES['/'];
  document.title = meta.title;

  const setMeta = (selector: string, content: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el) el.content = content;
  };

  const canonicalUrl = `${SITE_URL}${meta.path}`;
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
}
