import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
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
        },
      },
      {
        name: 'generate-constitution-sitemap',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const contentDir = path.resolve(__dirname, 'src/content/en');
          if (!fs.existsSync(distDir)) return;

          const slugs = new Set<string>(['', 'constitution', 'about']);
          if (fs.existsSync(contentDir)) {
            const files = fs.readdirSync(contentDir).filter((f) => f.endsWith('.md'));
            for (const file of files) {
              const raw = fs.readFileSync(path.join(contentDir, file), 'utf-8');
              for (const line of raw.split(/\r?\n/)) {
                const m = line.match(/^#\s+(.+)$/);
                if (!m) continue;
                const heading = m[1].trim();
                if (/^Preamble$/i.test(heading)) slugs.add('constitution/preamble');
                else if (/^Glossary/i.test(heading)) slugs.add('constitution/glossary');
                else {
                  const ch = heading.match(/^Chapter\s+([IVXLC]+)/i);
                  if (ch) slugs.add(`constitution/chapter-${ch[1].toLowerCase()}`);
                  const sc = heading.match(/^Schedule\s+([IVXLC]+)/i);
                  if (sc) slugs.add(`constitution/schedule-${sc[1].toLowerCase()}`);
                }
              }
            }
          }

          const baseUrl = (process.env.APP_URL || 'https://example.com').replace(/\/$/, '');
          const today = new Date().toISOString().split('T')[0];
          const urls = Array.from(slugs)
            .map(
              (route) =>
                `  <url>\n    <loc>${baseUrl}/${route}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`
            )
            .join('\n');

          const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf-8');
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
