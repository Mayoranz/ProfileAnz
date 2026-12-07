import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Inlines the compiled CSS bundle into index.html during client production build
 * to eliminate render-blocking CSS network roundtrips (0ms CSS CRP delay).
 */
function inlineCssPlugin() {
  return {
    name: 'inline-css-production',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || typeof htmlAsset.source !== 'string') return;

      let cssContent = '';
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && asset.type === 'asset') {
          cssContent += asset.source;
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const linkRegex = new RegExp(
            `<link[^>]+rel=["']stylesheet["'][^>]+href=["']/?${escaped}["'][^>]*>\\s*`,
            'gi'
          );
          htmlAsset.source = htmlAsset.source.replace(linkRegex, '');
          delete bundle[fileName];
        }
      }

      if (cssContent) {
        htmlAsset.source = htmlAsset.source.replace(
          '</head>',
          `  <style>${cssContent}</style>\n  </head>`
        );
      }

      // Hero HTML is pre-rendered, so move hydration scripts to end of <body>
      // with fetchpriority="low" so above-the-fold HTML/CSS/Hero image paint first.
      const moduleTags = [];
      htmlAsset.source = htmlAsset.source.replace(
        /<link rel="modulepreload"[^>]*>\s*/gi,
        ''
      );
      htmlAsset.source = htmlAsset.source.replace(
        /<script type="module"[^>]*><\/script>\s*/gi,
        (match) => {
          moduleTags.push(
            match.replace('<script type="module"', '<script type="module" fetchpriority="low"')
          );
          return '';
        }
      );
      if (moduleTags.length > 0) {
        htmlAsset.source = htmlAsset.source.replace(
          '</body>',
          `  ${moduleTags.join('\n    ')}\n  </body>`
        );
      }
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  plugins: isSsrBuild
    ? [react(), tailwindcss()]
    : [react(), tailwindcss(), inlineCssPlugin()],
  resolve: {
    alias: [
      { find: 'react-dom/client', replacement: 'preact/compat/client' },
      { find: 'react-dom/server', replacement: 'preact/compat/server' },
      { find: 'react-dom/test-utils', replacement: 'preact/test-utils' },
      { find: 'react-dom', replacement: 'preact/compat' },
      { find: 'react/jsx-runtime', replacement: 'preact/jsx-runtime' },
      { find: 'react/jsx-dev-runtime', replacement: 'preact/jsx-dev-runtime' },
      { find: 'react/compiler-runtime', replacement: 'preact/compat/compiler-runtime' },
      { find: 'react', replacement: 'preact/compat' },
      { find: 'scheduler', replacement: 'preact/compat/scheduler' },
    ],
  },
  ssr: {
    noExternal: ['lucide-react'],
  },
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    cssMinify: true,
    minify: 'esbuild',
  },
  server: {
    watch: {
      ignored: ['**/sertifikat/**'],
    },
  },
}));
