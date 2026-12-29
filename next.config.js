/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    // Allow blob URLs for image previews
    dangerouslyAllowSVG: false,
    remotePatterns: [],
    unoptimized: true,
  },
  async rewrites() {
    // Domain association files for the mobile app (Universal Links and App
    // Links). The handlers pick the content from the Host header and answer
    // 404 for unknown hosts; no redirect is ever involved.
    return [
      { source: '/.well-known/apple-app-site-association', destination: '/well-known/aasa' },
      { source: '/.well-known/assetlinks.json', destination: '/well-known/assetlinks' },
    ]
  },
  async headers() {
    // These routes render purely client-side from a fresh auth/session
    // check — Next's static-page optimization otherwise tags them
    // `s-maxage=31536000, stale-while-revalidate`, which a PWA installed
    // on a phone's home screen can hold onto indefinitely (it resumes the
    // backgrounded tab instead of reloading), silently freezing users on
    // whatever build was live when they first opened the app.
    const noCache = {
      key: 'Cache-Control',
      value: 'private, no-cache, no-store, max-age=0, must-revalidate',
    }
    const authenticatedRoutes = ['/chat', '/settings', '/onboarding', '/group', '/training', '/auth', '/portal', '/events']
    return authenticatedRoutes.flatMap((path) => [
      { source: path, headers: [noCache] },
      { source: `${path}/:path*`, headers: [noCache] },
    ])
  },
}

module.exports = nextConfig
