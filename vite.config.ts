import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { dispatchNodeRequest } from './server/standaloneServer.ts'

function tokenwiseApiPlugin(mode: string): Plugin {
  const serverEnv = loadEnv(mode, process.cwd(), '')

  return {
    name: 'tokenwise-api-middleware',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        void dispatchNodeRequest(req, res, { ...process.env, ...serverEnv }).then(
          (handled) => {
            if (!handled) next()
          },
          (err) => next(err)
        )
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        void dispatchNodeRequest(req, res, { ...process.env, ...serverEnv }).then(
          (handled) => {
            if (!handled) next()
          },
          (err) => next(err)
        )
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), tokenwiseApiPlugin(mode)],
}))
