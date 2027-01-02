import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

const env = loadEnv('test', import.meta.dirname, 'MONGODB_');

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Tests never use the MONGODB_URI database.
    env: {
      MONGODB_URI: env.MONGODB_URI_TEST ?? 'mongodb://localhost:27017/ats_e2e',
      // Nor do they clear the cache of a web app that is running.
      WEBHOOK_SECRET: '',
    },
  },
});
