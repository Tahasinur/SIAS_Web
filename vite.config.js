import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Serves the same API in development that Vercel runs from api/index.js in production. */
function apiServer() {
  return {
    name: 'sias-api',
    apply: 'serve',
    async configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, server.config.root, ''))

      // A computed path keeps these files out of the bundled config, so builds never load them.
      const load = (file) => import(new URL(file, import.meta.url).href)
      const { getRequestListener } = await import('@hono/node-server')
      if (!process.env.DATABASE_URL) {
        await (await load('./server/devDatabase.js')).useLocalDatabase('.data/pglite')
        await (await load('./server/posts.js')).seedPosts()
      }
      const { default: app } = await load('./server/app.js')
      const { lastPortalSync, syncPortalAlumni } = await load('./server/alumni.js')

      if (!(await lastPortalSync())) {
        syncPortalAlumni().catch((error) => server.config.logger.warn(`Alumni sync failed: ${error.message}`))
      }

      const listener = getRequestListener(app.fetch)
      server.middlewares.use((req, res, next) => (/^\/api(\/|$)/.test(req.url) ? listener(req, res) : next()))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), apiServer()],
})
