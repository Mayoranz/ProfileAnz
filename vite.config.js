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
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    cssMinify: true,
    minify: 'esbuild',
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              'vendor-react': ['react', 'react-dom', 'react-dom/client', 'scheduler'],
            },
          },
        },
  },
  server: {
    watch: {
      ignored: ['**/sertifikat/**'],
    },
  },
}));
