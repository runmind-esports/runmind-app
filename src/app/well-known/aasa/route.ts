import { buildAasa, isPublicHost, wellKnownResponse } from '../hosts'

// Served at /.well-known/apple-app-site-association through a rewrite in
// next.config.js. The body depends on the Host header, so it must never be
// prerendered at build time.
export const dynamic = 'force-dynamic'

export function GET(request: Request): Response {
  const isPublic = isPublicHost(request.headers.get('host'))
  return wellKnownResponse(isPublic ? buildAasa() : null)
}

// Same status and headers as GET; the HTTP server drops the body for HEAD.
export const HEAD = GET
