import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {PUBLIC_SITEMAP_ROUTES, ROUTES, SITE_URL} from './src/seo/routes';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and generates route-specific static HTML
      // files for public sitemap routes so every sitemap URL returns HTTP 200
      // with its own canonical tag before JS executes.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const indexHtmlPath = path.resolve(distDir, 'index.html');
          if (!fs.existsSync(indexHtmlPath)) {
            return;
          }
          const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');

          for (const routePath of PUBLIC_SITEMAP_ROUTES) {
            if (routePath === '/') continue;
            const meta = ROUTES[routePath];
            const canonicalUrl = `${SITE_URL}${meta.path}`;
            const escapedTitle = escapeHtmlAttr(meta.title);
            const escapedDesc = escapeHtmlAttr(meta.description);
            const escapedOgDesc = escapeHtmlAttr(
              meta.ogDescription ?? meta.description,
            );

            const routeHtml = baseHtml
              .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapedTitle}</title>`)
              .replace(
                /<meta\s+name="description"[\s\S]*?\/>/,
                `<meta name="description" content="${escapedDesc}" />`,
              )
              .replace(
                /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
                `<link rel="canonical" href="${canonicalUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:url" content="${canonicalUrl}" />`,
              )
              .replace(
                /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:title" content="${escapedTitle}" />`,
              )
              .replace(
                /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
                `<meta property="og:description" content="${escapedOgDesc}" />`,
              )
              .replace(
                /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
                `<meta name="twitter:title" content="${escapedTitle}" />`,
              )
              .replace(
                /<meta\s+name="twitter:description"[\s\S]*?\/>/,
                `<meta name="twitter:description" content="${escapedDesc}" />`,
              );

            const outFilePath = path.resolve(distDir, `${meta.path.slice(1)}.html`);
            fs.writeFileSync(outFilePath, routeHtml, 'utf-8');
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
