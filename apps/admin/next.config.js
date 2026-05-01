import path from 'node:path'
import { fileURLToPath } from 'node:url'
import nextEnv from '@next/env'

const { loadEnvConfig } = nextEnv

const configDir = path.dirname(fileURLToPath(import.meta.url))
const workspaceRoot = path.resolve(configDir, '../..')

loadEnvConfig(workspaceRoot)
loadEnvConfig(configDir)

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  // Admin proxies most API calls to the web app, but keeps /api/admin/* local
  async rewrites() {
    const webUrl = process.env.NEXT_PUBLIC_WEB_URL ?? 'http://localhost:3000'
    return [
      // Keep driver APIs local in admin app
      {
        source: '/api/drivers/:path*',
        destination: '/api/drivers/:path*',
      },
      // Keep transfers APIs local in admin app
      {
        source: '/api/transfers/:path*',
        destination: '/api/transfers/:path*',
      },
      // Keep shared admin resources local
      {
        source: '/api/users/:path*',
        destination: '/api/users/:path*',
      },
      {
        source: '/api/vehicles/:path*',
        destination: '/api/vehicles/:path*',
      },
      {
        source: '/api/ride-types/:path*',
        destination: '/api/ride-types/:path*',
      },
      // Proxy admin API to the web app
      {
        source: '/api/admin/:path*',
        destination: `${webUrl}/api/admin/:path*`,
      },
      // Keep NextAuth on this app so admin sign-in creates the admin session cookie
      {
        source: '/api/auth/:path*',
        destination: '/api/auth/:path*',
      },
      // Proxy everything else to web
      {
        source: '/api/:path*',
        destination: `${webUrl}/api/:path*`,
      },
    ]
  },
}

export default nextConfig;
