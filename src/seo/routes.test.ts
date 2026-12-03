import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  normalizePath,
  PUBLIC_SITEMAP_ROUTES,
  ROUTES,
  SITE_URL,
} from './routes';

describe('VoxForging SEO metadata and structured data', () => {
  it('defines exact homepage title, description, and Open Graph tagline', () => {
    const home = ROUTES['/'];
    assert.equal(home.title, 'VoxForging – Online Voice Changer & Audio Studio');
    assert.equal(
      home.description,
      'Transform your voice with VoxForging. Explore 32 creative voice effects, pitch shifting, audio processing and WAV exports in a browser-based audio studio.'
    );
    assert.equal(home.ogDescription, 'Forge Your Voice. Shape Your Sound.');
    assert.equal(SITE_URL, 'https://voxforge-6an.pages.dev');
  });

  it('normalizes legacy signup aliases and unknown routes safely', () => {
    assert.equal(normalizePath('/'), '/');
    assert.equal(normalizePath('/how-it-works/'), '/how-it-works');
    assert.equal(normalizePath('/create-account'), '/register');
    assert.equal(normalizePath('/non-existent'), '/');
  });

  it('embeds required Open Graph, verification, canonical, and JSON-LD blocks in index.html without duplicates', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');

    const countOccurrences = (pattern: RegExp): number =>
      (html.match(pattern) ?? []).length;

    assert.equal(
      countOccurrences(
        /<title>VoxForging – Online Voice Changer & Audio Studio<\/title>/g
      ),
      1
    );
    assert.equal(countOccurrences(/name="description"/g), 1);
    assert.equal(countOccurrences(/rel="canonical"/g), 1);
    assert.equal(countOccurrences(/name="google-site-verification"/g), 1);
    assert.equal(countOccurrences(/property="og:site_name"/g), 1);
    assert.equal(countOccurrences(/property="og:title"/g), 1);
    assert.equal(countOccurrences(/property="og:description"/g), 1);
    assert.equal(countOccurrences(/property="og:type"/g), 1);
    assert.equal(countOccurrences(/property="og:url"/g), 1);
    assert.equal(
      countOccurrences(
        /https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-1621341797565931/g
      ),
      1
    );

    assert.ok(
      html.includes(
        '<meta name="google-site-verification" content="Hdt4H3CRVRFHVYkSTUolENHtLKPEsHH7aWgHmaqVGL4" />'
      )
    );
    assert.ok(html.includes('crossorigin="anonymous"'));
    assert.ok(
      html.includes(
        '<meta property="og:description" content="Forge Your Voice. Shape Your Sound." />'
      )
    );
    assert.ok(
      html.includes('<meta property="og:site_name" content="VoxForging" />')
    );
    assert.ok(html.includes('<meta property="og:type" content="website" />'));
    assert.ok(
      html.includes(
        '<meta property="og:url" content="https://voxforge-6an.pages.dev/" />'
      )
    );

    const ldMatch = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    assert.ok(ldMatch, 'Expected JSON-LD script block in index.html');
    const jsonLd = JSON.parse(ldMatch[1]) as {
      '@context': string;
      '@graph': Array<Record<string, unknown>>;
    };
    assert.equal(jsonLd['@context'], 'https://schema.org');

    const types = jsonLd['@graph'].map((node) => node['@type']);
    assert.deepEqual(types.sort(), [
      'Organization',
      'SoftwareApplication',
      'WebSite',
    ]);

    for (const node of jsonLd['@graph']) {
      assert.equal(node.name, 'VoxForging');
      assert.equal(node.url, 'https://voxforge-6an.pages.dev/');
    }

    const softwareApp = jsonLd['@graph'].find(
      (n) => n['@type'] === 'SoftwareApplication'
    );
    assert.ok(softwareApp);
    assert.match(
      String(softwareApp.description),
      /browser-based audio workbench and voice changer/i
    );
  });

  it('maintains valid public sitemap.xml, robots.txt, and Cloudflare _headers without private routes', () => {
    const sitemapRaw = readFileSync(
      resolve(process.cwd(), 'public/sitemap.xml'),
      'utf-8'
    );
    assert.ok(
      sitemapRaw.startsWith('<?xml version="1.0" encoding="UTF-8"?>'),
      'sitemap.xml must start with UTF-8 XML declaration without BOM'
    );
    assert.ok(
      sitemapRaw.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"')
    );

    const locs = Array.from(
      sitemapRaw.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g),
      (m) => m[1]
    );
    const expectedLocs = PUBLIC_SITEMAP_ROUTES.map((p) => `${SITE_URL}${p}`);
    assert.deepEqual(locs, expectedLocs);
    assert.equal(new Set(locs).size, locs.length);

    for (const privatePath of ['/login', '/register', '/dashboard']) {
      assert.equal(
        sitemapRaw.includes(privatePath),
        false,
        `Private route ${privatePath} must not appear in sitemap.xml`
      );
    }

    const robotsRaw = readFileSync(
      resolve(process.cwd(), 'public/robots.txt'),
      'utf-8'
    );
    assert.match(robotsRaw, /^User-agent:\s*\*/m);
    assert.match(robotsRaw, /^Allow:\s*\//m);
    assert.ok(
      robotsRaw.includes('Sitemap: https://voxforge-6an.pages.dev/sitemap.xml')
    );

    const headersRaw = readFileSync(
      resolve(process.cwd(), 'public/_headers'),
      'utf-8'
    );
    assert.ok(headersRaw.includes('/sitemap.xml'));
    assert.ok(headersRaw.includes('Content-Type: application/xml; charset=utf-8'));
    assert.ok(headersRaw.includes('/dashboard'));
    assert.ok(headersRaw.includes('X-Robots-Tag: noindex, nofollow'));
  });
});
