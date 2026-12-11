import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const partialsDir = resolve(root, 'src/partials');
const iconsDir = resolve(root, 'node_modules/lucide-static/icons');

/**
 * Tiny HTML include step, so shared parts are written once.
 *
 *   <!-- @include app-shell-start active="today" title="Today" -->
 *       Inserts src/partials/app-shell-start.html.
 *       {{title}} is replaced by the value given; missing values become "".
 *       {{a||b}} uses the value of a, or of b when a is not given.
 *       {{current:today}} becomes aria-current="page" when active="today".
 *
 *   <!-- @icon calendar-days class="size-5" -->
 *       Inserts the Lucide icon (https://lucide.dev) as inline SVG.
 *
 * Each partial maps to one component or layout for the React build.
 */
const attrRe = /([\w-]+)="([^"]*)"/g;
const parseAttrs = (s = '') => Object.fromEntries([...s.matchAll(attrRe)].map((m) => [m[1], m[2]]));

function icon(name, attrs) {
  const file = resolve(iconsDir, `${name}.svg`);
  if (!existsSync(file)) throw new Error(`Unknown Lucide icon "${name}"`);
  const cls = attrs.class ?? 'ts-icon'; // 20px; components can resize their icons (e.g. .ts-badge svg)
  return readFileSync(file, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s*class="[^"]*"/, '')
    .replace('<svg', `<svg class="${cls}" aria-hidden="true" focusable="false"`)
    .replace(/\s*\n\s*/g, ' ')
    .trim();
}

function expand(html, depth = 0) {
  if (depth > 8) throw new Error('Includes nested too deeply');
  return html
    .replace(/<!--\s*@icon\s+([\w-]+)([^>]*?)-->/g, (_, name, a) => icon(name, parseAttrs(a)))
    .replace(/<!--\s*@include\s+([\w-]+)([^>]*?)-->/g, (_, name, a) => {
      const params = parseAttrs(a);
      // A comment at the very top of a partial is its usage notes: keep it out of the pages.
      let part = readFileSync(resolve(partialsDir, `${name}.html`), 'utf8').replace(/^\s*<!--[\s\S]*?-->\s*/, '');
      part = part
        .replace(/\{\{current:([\w-]+)\}\}/g, (_, v) => (params.active === v ? 'aria-current="page"' : ''))
        .replace(/\{\{([\w-]+)(?:\|\|([\w-]+))?\}\}/g, (_, k, fb) => params[k] ?? (fb ? params[fb] : undefined) ?? '');
      return expand(part, depth + 1);
    });
}

const htmlIncludes = () => ({
  name: 'html-includes',
  transformIndexHtml: { order: 'pre', handler: (html) => expand(html) },
  handleHotUpdate({ file, server }) {
    if (file.startsWith(partialsDir)) server.ws.send({ type: 'full-reload' });
  },
});

/**
 * Built pages must also work when opened straight from disk (double-clicking a file in the ZIP).
 * Browsers block module scripts and crossorigin requests on file:// pages, so the built HTML loads
 * the (import-free) script as a classic deferred script and drops crossorigin.
 */
const worksFromDisk = () => ({
  name: 'works-from-disk',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type !== 'asset' || !file.fileName.endsWith('.html')) continue;
      file.source = String(file.source)
        .replace(/<script type="module" crossorigin src=/g, '<script defer src=')
        .replace(/ crossorigin(?=[\s>])/g, '');
    }
    for (const file of Object.values(bundle)) {
      if (file.type === 'chunk' && (file.imports.length || /^\s*(import|export)\b/m.test(file.code))) {
        this.error(`${file.fileName} uses import/export, so it cannot run as a classic script from disk`);
      }
    }
  },
});

const pages = Object.fromEntries(
  readdirSync(resolve(root, 'pages'))
    .filter((f) => f.endsWith('.html'))
    .map((f) => [`pages/${f.replace('.html', '')}`, resolve(root, 'pages', f)]),
);

export default defineConfig({
  base: './',
  plugins: [htmlIncludes(), tailwindcss(), worksFromDisk()],
  build: {
    modulePreload: false,
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        components: resolve(root, 'components.html'),
        ...pages,
      },
    },
  },
});
