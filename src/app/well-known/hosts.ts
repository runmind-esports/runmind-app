// Domain association files (Apple AASA and Android assetlinks.json) for the
// RunMind Flutter app. Each public host points to exactly one app flavor, and
// only the `Host` header decides which one: `X-Forwarded-Host` is ignored on
// purpose, since any caller can set it and Cloud Run does not overwrite it.
//
// The values are public identifiers (Apple Team ID, bundle IDs, package names,
// certificate SHA-256 fingerprints) but still come from the environment by
// name, so the real values live in the Cloud Run service config, not in git.

export type AppFlavor = 'prod' | 'staging'

interface FlavorConfig {
  appleBundleId: string
  androidPackageName: string
  fingerprintEnvName: 'ANDROID_CERT_SHA256_PROD' | 'ANDROID_CERT_SHA256_STAGING'
}

const FLAVORS: Record<AppFlavor, FlavorConfig> = {
  prod: {
    appleBundleId: 'com.br.runmind.app',
    androidPackageName: 'com.br.runmind.app',
    fingerprintEnvName: 'ANDROID_CERT_SHA256_PROD',
  },
  staging: {
    appleBundleId: 'com.br.runmind.app.staging',
    androidPackageName: 'com.br.runmind.app.staging',
    fingerprintEnvName: 'ANDROID_CERT_SHA256_STAGING',
  },
}

const PROD_HOSTS = ['runmind.com.br', 'www.runmind.com.br']
const STAGING_HOST = 'staging.runmind.com.br'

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

export function isStagingEnabled(): boolean {
  return process.env.WELL_KNOWN_STAGING === '1'
}

// Maps the raw `Host` header to a flavor. Unknown hosts, including the
// `*.run.app` service URL, return null and must be answered with 404.
export function resolveFlavor(hostHeader: string | null): AppFlavor | null {
  if (!hostHeader) return null
  const hostname = hostHeader.trim().toLowerCase().split(':')[0]
  if (PROD_HOSTS.includes(hostname)) return 'prod'
  if (hostname === STAGING_HOST && isStagingEnabled()) return 'staging'
  return null
}

function readAppleTeamId(): string | null {
  const value = (process.env.APPLE_TEAM_ID ?? '').trim()
  if (!APPLE_TEAM_ID_PATTERN.test(value)) {
    console.error('Error building apple-app-site-association: APPLE_TEAM_ID is missing or malformed')
    return null
  }
  return value
}

// Accepts one fingerprint or a comma-separated list (key rotation).
function readFingerprints(flavor: AppFlavor): string[] | null {
  const envName = FLAVORS[flavor].fingerprintEnvName
  const fingerprints = (process.env[envName] ?? '')
    .split(',')
    .map((item) => item.trim().toUpperCase())
    .filter((item) => item.length > 0)
  if (fingerprints.length === 0 || !fingerprints.every((item) => SHA256_FINGERPRINT_PATTERN.test(item))) {
    console.error(`Error building assetlinks.json: ${envName} is missing or malformed`)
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

export function buildAasa(flavor: AppFlavor): AppleAppSiteAssociation | null {
  const teamId = readAppleTeamId()
  if (!teamId) return null
  return {
    applinks: {
      details: [
        {
          appIDs: [`${teamId}.${FLAVORS[flavor].appleBundleId}`],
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

export function buildAssetLinks(flavor: AppFlavor): AssetLinkStatement[] | null {
  const fingerprints = readFingerprints(flavor)
  if (!fingerprints) return null
  return [
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: FLAVORS[flavor].androidPackageName,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ]
}

export function wellKnownResponse(body: unknown): Response {
  if (body === null) {
    return new Response(null, { status: 404, headers: NOT_FOUND_HEADERS })
  }
  return new Response(JSON.stringify(body), { status: 200, headers: FOUND_HEADERS })
}
