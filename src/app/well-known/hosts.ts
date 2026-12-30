// Domain association files (Apple AASA and Android assetlinks.json) for the
// RunMind Flutter app. The app has two flavors, `prod` and `dev`, and both use
// the same public host (runmind.com.br): there is no staging. Only the `Host`
// header decides whether the files are served: `X-Forwarded-Host` is ignored on
// purpose, since any caller can set it and Cloud Run does not overwrite it.
//
// The values are public identifiers (Apple Team ID, bundle IDs, package names,
// certificate SHA-256 fingerprints) but still come from the environment by
// name, so the real values live in the Cloud Run service config, not in git.
// A flavor whose fingerprint is not configured is simply left out.

export type AppFlavor = 'prod' | 'dev'

interface FlavorConfig {
  // The iOS prod app ships as `runmind-app` (the App Store Connect record
  // created first); `com.br.runmind.app` stays listed for local builds.
  appleBundleIds: string[]
  androidPackageName: string
  fingerprintEnvName: 'ANDROID_CERT_SHA256_PROD' | 'ANDROID_CERT_SHA256_DEV'
}

const FLAVORS: Record<AppFlavor, FlavorConfig> = {
  prod: {
    appleBundleIds: ['runmind-app', 'com.br.runmind.app'],
    androidPackageName: 'com.br.runmind.mobile',
    fingerprintEnvName: 'ANDROID_CERT_SHA256_PROD',
  },
  dev: {
    appleBundleIds: ['com.br.runmind.app.dev'],
    androidPackageName: 'com.br.runmind.mobile.dev',
    fingerprintEnvName: 'ANDROID_CERT_SHA256_DEV',
  },
}

const FLAVOR_ORDER: AppFlavor[] = ['prod', 'dev']

const PUBLIC_HOSTS = ['runmind.com.br', 'www.runmind.com.br']

// Only the provider callback pages open the app; every other path of the site
// stays in the browser.
export const CALLBACK_PATHS = ['/auth/strava/callback*', '/auth/garmin/callback*']

const APPLE_TEAM_ID_PATTERN = /^[A-Z0-9]{10}$/
const SHA256_FINGERPRINT_PATTERN = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/

export const FOUND_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'public, max-age=3600',
  'X-Content-Type-Options': 'nosniff',
}

const NOT_FOUND_HEADERS = {
  'Cache-Control': 'no-store',
}

// True only for the public hosts. Unknown hosts, including the `*.run.app`
// service URL, must be answered with 404.
export function isPublicHost(hostHeader: string | null): boolean {
  if (!hostHeader) return false
  const hostname = hostHeader.trim().toLowerCase().split(':')[0]
  return PUBLIC_HOSTS.includes(hostname)
}

function readAppleTeamId(): string | null {
  const value = (process.env.APPLE_TEAM_ID ?? '').trim()
  if (!APPLE_TEAM_ID_PATTERN.test(value)) {
    console.error('Error building apple-app-site-association: APPLE_TEAM_ID is missing or malformed')
    return null
  }
  return value
}

// Accepts one fingerprint or a comma-separated list (key rotation). An empty
// value means the flavor is not published; a malformed one is logged.
function readFingerprints(flavor: AppFlavor): string[] | null {
  const envName = FLAVORS[flavor].fingerprintEnvName
  const fingerprints = (process.env[envName] ?? '')
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter((item) => item.length > 0)
  if (fingerprints.length === 0) return null
  if (!fingerprints.every((item) => SHA256_FINGERPRINT_PATTERN.test(item))) {
    console.error(`Error building assetlinks.json: ${envName} is malformed`)
    return null
  }
  return fingerprints
}

export interface AppleAppSiteAssociation {
  applinks: {
    details: Array<{
      appIDs: string[]
      components: Array<{ '/': string }>
    }>
  }
}

export function buildAasa(): AppleAppSiteAssociation | null {
  const teamId = readAppleTeamId()
  if (!teamId) return null
  return {
    applinks: {
      details: [
        {
          appIDs: FLAVOR_ORDER.flatMap((flavor) =>
            FLAVORS[flavor].appleBundleIds.map((bundleId) => `${teamId}.${bundleId}`),
          ),
          components: CALLBACK_PATHS.map((path) => ({ '/': path })),
        },
      ],
    },
  }
}

export interface AssetLinkStatement {
  relation: string[]
  target: {
    namespace: 'android_app'
    package_name: string
    sha256_cert_fingerprints: string[]
  }
}

export function buildAssetLinks(): AssetLinkStatement[] | null {
  const statements: AssetLinkStatement[] = []
  for (const flavor of FLAVOR_ORDER) {
    const fingerprints = readFingerprints(flavor)
    if (!fingerprints) continue
    statements.push({
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: FLAVORS[flavor].androidPackageName,
        sha256_cert_fingerprints: fingerprints,
      },
    })
  }
  if (statements.length === 0) {
    console.error('Error building assetlinks.json: no ANDROID_CERT_SHA256_* is configured')
    return null
  }
  return statements
}

export function wellKnownResponse(body: unknown): Response {
  if (body === null) {
    return new Response(null, { status: 404, headers: NOT_FOUND_HEADERS })
  }
  return new Response(JSON.stringify(body), { status: 200, headers: FOUND_HEADERS })
}
