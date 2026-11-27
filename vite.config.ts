import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// On Vercel, api/chat.ts is deployed as a function. This plugin serves the same
// file during `npm run dev`, so the chatbot behaves locally as it does online.
function devChatApi(): Plugin {
  return {
    name: 'dev-chat-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)

          const headers = new Headers()
          for (const [name, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(name, value)
          }
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
          const request = new Request(`http://${req.headers.host ?? 'localhost'}/api/chat`, {
            method: req.method,
            headers,
            body: hasBody ? Buffer.concat(chunks) : undefined,
          })

          const { default: handler } = await server.ssrLoadModule('/api/chat.ts')
          const response: Response = await handler(request)
          res.statusCode = response.status
          response.headers.forEach((value, name) => res.setHeader(name, value))
          res.end(await response.text())
        } catch (error) {
          console.error('[dev-chat-api]', error)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: 'dev_server_error' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // Makes CHAT_API_KEY, CHAT_API_URL and CHAT_MODEL from .env.local visible to
  // api/chat.ts in development. They are never sent to the browser.
  const chatEnv = loadEnv(mode, process.cwd(), 'CHAT_')
  for (const [name, value] of Object.entries(chatEnv)) process.env[name] ??= value

  return {
    plugins: [react(), tailwindcss(), devChatApi()],
  }
})
