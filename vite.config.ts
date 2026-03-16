import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import path from 'path'
import type { IncomingMessage, ServerResponse } from 'http'
import https from 'https'
import http from 'http'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function rssProxyMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
  if (!req.url?.startsWith('/api/rss')) return next()

  const urlObj = new URL(req.url, 'http://localhost')
  const feedUrl = urlObj.searchParams.get('url')
  if (!feedUrl) {
    res.writeHead(400)
    res.end('Missing url param')
    return
  }

  const mod = feedUrl.startsWith('https') ? https : http
  const proxyReq = mod.get(feedUrl, { timeout: 12000 }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode ?? 502, {
      'Content-Type': proxyRes.headers['content-type'] || 'application/xml',
      'Access-Control-Allow-Origin': '*',
    })
    proxyRes.pipe(res)
  })

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(502)
      res.end('Proxy error')
    }
  })

  proxyReq.on('timeout', () => {
    proxyReq.destroy()
    if (!res.headersSent) {
      res.writeHead(504)
      res.end('Timeout')
    }
  })
}

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'rss-proxy',
      configureServer(server) {
        server.middlewares.use(rssProxyMiddleware)
      },
    },
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    proxy: {
      '/api/opensky': {
        target: 'https://opensky-network.org/api',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api\/opensky/, ''),
        secure: true,
      },
    },
  },
})
