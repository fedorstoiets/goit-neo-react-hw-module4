import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleSearchRequest } from './server/search.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const accessKey = process.env.UNSPLASH_ACCESS_KEY || env.UNSPLASH_ACCESS_KEY;

  function searchMiddleware(server) {
    server.middlewares.use('/api/search', (req, res) => {
      void handleSearchRequest(req, res, accessKey);
    });
  }

  return {
    plugins: [
      react(),
      {
        name: 'local-search-api',
        configureServer: searchMiddleware,
        configurePreviewServer: searchMiddleware,
      },
    ],
    test: { environment: 'jsdom' },
  };
});
