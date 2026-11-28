import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import process from 'node:process'
import { randomUUID } from 'node:crypto'
import { workspaceDevApi } from './server/dev-api.js'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  if (command === 'serve') {
    const env = loadEnv(mode, process.cwd(), '')
    for (const [key, value] of Object.entries(env)) {
      if (/^(FIREBASE_SERVICE_ACCOUNT_JSON$|OPENAI_API_KEY$|CRON_SECRET$|RESEND_API_KEY$|SHOPIFY_|STRIPE_|VORIXO_)/.test(key)) {
        process.env[key] ??= value
      }
    }
  }
  const release = randomUUID()
  return { plugins: [react(), workspaceDevApi(), {
    name: 'vorixo-release-id',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'vorixo-release', content: release }, injectTo: 'head' }],
  }] }
})
