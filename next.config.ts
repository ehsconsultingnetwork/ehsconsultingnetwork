import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Silence workspace root lockfile detection warning
  outputFileTracingRoot: path.join(__dirname),
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/wireframes/:slug', destination: '/wireframes/:slug.html' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
}

export default nextConfig
