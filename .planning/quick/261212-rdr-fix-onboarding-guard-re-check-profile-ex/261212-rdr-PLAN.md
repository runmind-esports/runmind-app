---
phase: 261212-rdr-fix-onboarding-guard-re-check-profile-ex
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - src/features/onboarding/services/onboardingApi.ts
  - src/features/chat/components/Chat.tsx
autonomous: true
requirements: [RDR-ONBOARDING-GUARD]

must_haves:
  truths:
    - "A logged-in user whose runner_profiles row was deleted (reset) is redirected from /chat to /onboarding, instead of getting stuck in /chat forever"
    - "A logged-in user with a valid profile loads /chat normally with no extra flash or redirect loop"
    - "A transient/network error while checking profile existence does NOT bounce the user into onboarding (fail-open behavior)"
  artifacts:
    - path: "src/features/onboarding/services/onboardingApi.ts"
      provides: "onboardingApi.hasProfile() — resolves true on GET /api/v1/training/profile 200, false on 404, rethrows on other errors"
      contains: "hasProfile: async (): Promise<boolean>"
    - path: "src/features/chat/components/Chat.tsx"
      provides: "Durable onboarding-profile guard re-evaluated on every authenticated chat load"
      contains: "onboardingApi.hasProfile()"
  key_links:
    - from: "src/features/chat/components/Chat.tsx"
      to: "src/features/onboarding/services/onboardingApi.ts"
      via: "import { onboardingApi } from '@/features/onboarding/services/onboardingApi'"
      pattern: "onboardingApi\\.hasProfile\\("
    - from: "src/features/chat/components/Chat.tsx"
      to: "/onboarding"
      via: "router.push('/onboarding') when hasProfile === false"
      pattern: "router\\.push\\('/onboarding'\\)"
---

<objective>
Fix a real production bug: a user whose `runner_profiles` row was deleted (reset) while still holding a valid JWT in localStorage gets stuck in `/chat` instead of being routed to `/onboarding`. The ONLY onboarding-completion check anywhere in the app currently runs once, inside the OAuth callback pages, and is never re-evaluated for an already-logged-in session. `Chat.tsx` only guards authentication, never checks whether a training profile still exists.

Root cause (already diagnosed via code investigation — do not re-investigate): onboarding completion has no dedicated boolean field in the backend; it is inferred purely from row existence (`GET /api/v1/training/profile` -> 200 if exists, 404 if not). `Chat.tsx` is the component that already owns the `/chat` route's auth guard (per CLAUDE.md: "The Chat component handles auth check and redirect"), so the fix adds a durable onboarding-profile guard there.

Purpose: Prevent users with a reset/deleted profile from being stuck on a broken `/chat` screen with no training data and no path back to onboarding.
Output: `onboardingApi.hasProfile()` service method + a re-checked guard in `Chat.tsx` that redirects to `/onboarding` on confirmed absence of a profile, fails open on transient errors, and extends the loading skeleton until the check resolves.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md
@CLAUDE.md

This is a verified bug fix with an exact, pre-diagnosed implementation — not a design task. Apply the code changes in this plan EXACTLY as specified. Do not improvise, restructure, or "improve" beyond what is written.
</context>

<interfaces>
Current full content of `src/features/onboarding/services/onboardingApi.ts` (verified read, unchanged except for the addition below):

```ts
import { runmidApiClient } from '@/shared/lib/apiClient'
import type { SaveProfileRequest, RunnerProfileResponse } from '../types/onboarding.types'

export const onboardingApi = {
  /**
   * Save runner profile (creates or updates)
   * POST /api/v1/training/profile
   */
  saveProfile: async (data: SaveProfileRequest): Promise<RunnerProfileResponse> => {
    const { data: response } = await runmidApiClient.post<RunnerProfileResponse>(
      '/api/v1/training/profile',
      data,
    )
    return response
  },

  /**
   * Download personalized training spreadsheet as XLSX blob
   * GET /api/v1/training/profile/spreadsheet
   */
  downloadSpreadsheet: async (): Promise<Blob> => {
    const { data } = await runmidApiClient.get('/api/v1/training/profile/spreadsheet', {
      responseType: 'blob',
    })
    return data
  },
}
```

Current full content of `src/features/chat/components/Chat.tsx` lines 1-98 (verified read, unchanged except for the additions below):

```tsx
'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useChat } from '../hooks/useChat'
import { useSidebar } from '../hooks/useSidebar'
import { useConversations } from '../hooks/useConversations'
import { useProjects } from '../hooks/useProjects'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { WelcomeScreen } from './WelcomeScreen'
import { Sidebar } from './Sidebar'
import { ImageAttachment } from '../hooks/useImageAttachments'

export function Chat() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [authLoading, isAuthenticated, router])
  const chat = useChat()
  ... (unchanged hooks and handlers) ...

  // Show loading skeleton while checking auth
  if (authLoading || !isAuthenticated) {
    return (
```
</interfaces>

<tasks>

<task type="auto">
  <name>Task 1: Add onboardingApi.hasProfile() and wire a re-checked onboarding guard into Chat.tsx</name>
  <files>src/features/onboarding/services/onboardingApi.ts, src/features/chat/components/Chat.tsx</files>
  <action>
STEP 1 — In `src/features/onboarding/services/onboardingApi.ts`, add this new method to the `onboardingApi` object (placement anywhere in the object is fine — after `saveProfile`, before `downloadSpreadsheet`, or at the end):

```ts
  /**
   * Check whether the user has completed onboarding (has a saved runner profile).
   * GET /api/v1/training/profile — resolves true on 200, false on 404.
   * Any other error (network failure, 5xx) is rethrown so the caller can fail open
   * instead of wrongly treating a transient error as "needs onboarding."
   */
  hasProfile: async (): Promise<boolean> => {
    try {
      await runmidApiClient.get('/api/v1/training/profile')
      return true
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err?.response?.status === 404) {
        return false
      }
      throw error
    }
  },
```

STEP 2 — In `src/features/chat/components/Chat.tsx`, replace the block spanning lines 1 through 27 (imports through `const chat = useChat()`) with:

```tsx
'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useChat } from '../hooks/useChat'
import { useSidebar } from '../hooks/useSidebar'
import { useConversations } from '../hooks/useConversations'
import { useProjects } from '../hooks/useProjects'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { onboardingApi } from '@/features/onboarding/services/onboardingApi'
import { ChatHeader } from './ChatHeader'
import { MessageList } from './MessageList'
import { ChatInput } from './ChatInput'
import { WelcomeScreen } from './WelcomeScreen'
import { Sidebar } from './Sidebar'
import { ImageAttachment } from '../hooks/useImageAttachments'

export function Chat() {
  const router = useRouter()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const [hasProfile, setHasProfile] = useState<boolean | null>(null)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [authLoading, isAuthenticated, router])

  // Re-check onboarding completion on every authenticated chat load — not just
  // once at OAuth callback time. Without this, a user whose profile row was
  // deleted (reset) while still holding a valid JWT gets stuck in /chat forever,
  // since nothing else in the app ever checks profile existence again.
  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      return
    }
    let cancelled = false
    onboardingApi.hasProfile()
      .then((has) => {
        if (!cancelled) setHasProfile(has)
      })
      .catch(() => {
        // Fail open: a transient/network error shouldn't bounce a real user
        // into onboarding. Only a confirmed 404 (handled inside hasProfile)
        // should trigger that redirect.
        if (!cancelled) setHasProfile(true)
      })
    return () => {
      cancelled = true
    }
  }, [authLoading, isAuthenticated])

  // Redirect to onboarding once we've confirmed there's no profile
  useEffect(() => {
    if (hasProfile === false) {
      router.push('/onboarding')
    }
  }, [hasProfile, router])

  const chat = useChat()
```

STEP 3 — Further down in the same file, find the existing loading-skeleton check:

```tsx
  // Show loading skeleton while checking auth
  if (authLoading || !isAuthenticated) {
    return (
```

Replace with:

```tsx
  // Show loading skeleton while checking auth or onboarding completion
  if (authLoading || !isAuthenticated || hasProfile === null || hasProfile === false) {
    return (
```

Apply every step EXACTLY as given. Do NOT touch `src/app/auth/google/callback/page.tsx`, `src/app/auth/strava/callback/page.tsx`, or `src/app/(auth)/login/page.tsx` — out of scope. Do NOT add a `getProfile`-returning-the-data variant or change `SaveProfileRequest`/`RunnerProfileResponse` types. Do not modify any other part of either file beyond what is specified above.
  </action>
  <verify>
    <automated>grep -c "hasProfile: async" src/features/onboarding/services/onboardingApi.ts | grep -qx 1 && grep -c "onboardingApi.hasProfile(" src/features/chat/components/Chat.tsx | grep -qx 1 && grep -c "hasProfile === null || hasProfile === false" src/features/chat/components/Chat.tsx | grep -qx 1 && npm run lint && npm run build</automated>
  </verify>
  <done>`onboardingApi.hasProfile()` exists and is imported+called exactly once in `Chat.tsx`; the loading-skeleton condition includes `authLoading`, `!isAuthenticated`, `hasProfile === null`, and `hasProfile === false`; `npm run lint` and `npm run build` complete with zero new errors.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Chat.tsx -> runmidApiClient -> backend | Client reads JWT from localStorage and calls `GET /api/v1/training/profile`; response status (200/404/other) drives a client-side redirect decision |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-261212-01 | Denial of Service | `Chat.tsx` onboarding-guard effect | accept | A transient network/5xx error is caught and treated as `hasProfile = true` (fail-open), so a backend blip never locks a legitimate user out of `/chat`; no new attack surface introduced, only a read-only GET already used elsewhere in the app |
| T-261212-02 | Information Disclosure | `onboardingApi.hasProfile()` | accept | Reuses the existing authenticated `runmidApiClient` (JWT injected via interceptor); no new data is exposed beyond the existing 200/404 status already returned by this endpoint |
| T-261212-03 | Tampering | Redirect logic in `Chat.tsx` | accept | Redirect target is a hardcoded literal (`/onboarding`), not derived from any user-controlled input; no open-redirect surface |
</threat_model>

<verification>
1. `npm run lint` — zero new errors.
2. `npm run build` — zero new errors.
3. Manual/functional check (post-deploy): log in as a user with an existing profile — `/chat` loads normally, no redirect. Delete that user's `runner_profiles` row server-side, reload `/chat` — user is redirected to `/onboarding`.
</verification>

<success_criteria>
- `onboardingApi.hasProfile()` is defined in `src/features/onboarding/services/onboardingApi.ts`, resolving true on 200, false on 404, rethrowing on other errors.
- `Chat.tsx` calls `onboardingApi.hasProfile()` on every authenticated load (not just once at OAuth callback) and redirects to `/onboarding` when it resolves `false`.
- The loading skeleton remains visible until both auth and profile checks resolve, preventing a flash of the broken chat UI.
- A transient/network error during the profile check does not redirect the user (fail-open).
- `npm run lint` and `npm run build` pass with zero new errors.
- Single commit: `fix(chat): re-check onboarding completion on every chat load, not just at OAuth login`.
</success_criteria>

<output>
Create `.planning/quick/261212-rdr-fix-onboarding-guard-re-check-profile-ex/261212-rdr-SUMMARY.md` when done
</output>
