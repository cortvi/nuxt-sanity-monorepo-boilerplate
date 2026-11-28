import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';


// The e2e tests read the Sanity project from the same .env the app uses.
// CI has no .env (it sets the variables itself), so a missing file is fine:
const envPath = fileURLToPath(new URL('.env', import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);


export default defineConfig({
  test: {
    projects: [
      {
        // Pure logic, so it runs in Node, without Nuxt, Sanity or the network:
        test: {
          name: 'unit',
          include: ['tests/nuxt/**/*.test.ts'],
        },
        resolve: {
          alias: { '~': fileURLToPath(new URL('app', import.meta.url)) },
        },
      },
      {
        test: {
          name: 'e2e',
          include: ['tests/e2e/**/*.test.ts'],
          testTimeout: 60_000,
        },
      },
    ],
  },
});
