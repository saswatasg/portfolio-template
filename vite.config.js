import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import mdx from '@mdx-js/rollup';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import remarkGfm from 'remark-gfm';
import rehypeWrapTables from './plugins/rehype-wrap-tables.mjs';
import siteHeadPlugin from './plugins/vite-plugin-site-head.mjs';
import setupPlugin from './setup/plugin.mjs';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
  plugins: [
    mdx({ remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter, remarkGfm], rehypePlugins: [rehypeWrapTables] }),
    react(),
    // Fills index.html's <head> (title, meta, JSON-LD, favicon, analytics) from site.config.js.
    siteHeadPlugin(),
    // Dev only: setup wizard API at /__setup/api, local /api/* functions, startup checklist.
    setupPlugin(),
  ],
  server: {
    port: 3000,
  },
  resolve: {
    extensions: ['.jsx', '.js', '.tsx', '.ts', '.json'],
    alias: {
      '@site': path.resolve(__dirname, './site.config.js'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
