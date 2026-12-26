# Coding Conventions

**Analysis Date:** 2026-12-26

## Naming Patterns

**Files:**
- React components: PascalCase — `ChatInput.tsx`, `MessageBubble.tsx`, `AuthLayout.tsx`, `RuleCard.tsx`
- Hooks: camelCase with `use` prefix — `useChat.ts`, `useChatInput.ts`, `useCoaching.ts`
- Services/API modules: camelCase with `Api` suffix — `chatApi.ts`, `authApi.ts`, `coachingApi.ts`, `portalAuthApi.ts`
- Types: camelCase with `.types.ts` suffix inside a `types/` directory — `auth.types.ts`, `coaching.types.ts`; a feature without a `types/` dir keeps types inline in its service or schema file (e.g. `src/features/waitlist/waitlist.schema.ts`)
- Zod schemas: camelCase with `.schema.ts` suffix, co-located at the feature root (not inside a `schemas/` subfolder) for newer features — `src/features/waitlist/waitlist.schema.ts`
- Utilities: camelCase — `imageValidation.ts`, `oauth.ts`, `utils.ts`
- UI primitives (`src/components/ui/`): kebab-case — `button.tsx`, `textarea.tsx`, `scroll-area.tsx`
- Barrel files: always `index.ts` (component sub-directories use `index.ts` too, e.g. `src/features/chat/components/Sidebar/index.ts`)

**Functions:**
- camelCase for all functions: `sendMessage`, `loadConversation`, `toWaitlistPayload`, `errorMessage`
- React components use PascalCase named function declarations: `export function ChatInput() {}` — **never** arrow-function component exports
- Event handlers use `handle` prefix: `handleSubmit`, `handleKeyDown`, `handleSendMessage`
- Callback props use `on` prefix: `onSend`, `onClose`, `onSelectConversation`, `onRemove`
- API methods are grouped as object literals with async method properties: `chatApi.sendMessage()`, `coachingApi.listProfiles()` — not standalone exported functions
- React Query hooks that expose multiple mutations return one aggregate object with action + status fields per mutation (see `src/features/portal-coaching/hooks/useCoaching.ts`): `createRule`, `isCreating`, `updateRule`, `isUpdating`, etc.

**Variables:**
- camelCase: `isLoading`, `hasMessages`, `activeConversationId`
- Boolean variables use `is`/`has`/`can` prefix: `isSubmitting`, `hasAttachments`, `canSubmit`, `isRateLimit`
- Constants use UPPER_SNAKE_CASE: `ACCESS_TOKEN_KEY`, `PORTAL_ACCESS_TOKEN_KEY`, `MAX_FILE_SIZE`
- Refs use `Ref` suffix: `textareaRef`, `justCreatedRef`
- React Query key factories are exported `const` objects named `<feature>Keys`, built with `as const` tuples: `coachingKeys.profiles`, `coachingKeys.athlete(userId)` (see `src/features/portal-coaching/hooks/useCoaching.ts:16-20`, `authKeys` in `src/features/auth/hooks/useAuth.ts`)

**Types:**
- Interfaces use PascalCase: `Message`, `ChatState`, `AuthTokens`, `CoachingProfile`
- Props interfaces use component name + `Props` suffix: `ChatInputProps`, `ButtonProps`, `RuleCardProps`
- Type aliases inferred from Zod schemas use `Input` suffix: `LoginInput`, `WaitlistInput` (`z.infer<typeof waitlistSchema>`)
- API-specific types use `Api` prefix: `ApiMessage`, `ApiConversation`, `ApiAttachment`
- Request/response types use descriptive suffixes: `SendMessageRequest`, `SendMessageResponse`, `ListConversationsResponse`

## Code Style

**Formatting:**
- No Prettier config in the repo (`.prettierrc*` absent) — formatting is whatever the author's editor/ESLint produced. This is an **affirmed team decision**, not an oversight (see `team.md`): no Prettier, no additional lint rules beyond `next/core-web-vitals`.
- Single quotes for strings, consistently
- **No semicolons** at end of statements (near-universal: only 3 of 320 `.ts`/`.tsx` files under `src/` contain any trailing `;`)
- 2-space indentation
- Trailing commas in multi-line object/array literals and function args

**Linting:**
- ESLint 8 with `"extends": "next/core-web-vitals"` only — `.eslintrc.json` at repo root, no custom rules
- Run with `npm run lint`
- `npm run lint` is a required gate **only** in the GitHub Actions path (`.github/workflows/deploy.yml`); the manual `cloudbuild.yaml`/`scripts/deploy.sh` deploy path skips lint entirely — this is intentional, not a gap (see `team.md` Code Style section)
- Occasional `eslint-disable-next-line` for `react-hooks/exhaustive-deps` when a dependency array is intentionally incomplete

**TypeScript:**
- `strict: true`, target `ES2022`, `moduleResolution: "bundler"` (`tsconfig.json`)
- Use `interface` for object shapes (component props, API payloads, domain types); use `type` for unions, intersections, and Zod-inferred types
- Generic typing on every axios call: `chatApiClient.post<SendMessageResponse>(...)`, `portalApiClient.get<CoachingProfile[]>(...)`
- Avoid `any`; prefer a narrow inline type or `unknown` with a type guard — e.g. `(error as { response?: { status?: number } }).response?.status` in `src/features/chat/hooks/useChat.ts:194-195`, or `err instanceof AxiosError` narrowing in `src/features/portal-coaching/hooks/useCoaching.ts:9-14`

## Import Organization

- `@/*` maps to `./src/*` (`tsconfig.json` `paths`)
- Use `@/components/ui/button` for shared UI primitives
- Use `@/shared/lib/apiClient` for the axios client instances
- Use `@/lib/utils` for `cn()` and `generateId()`
- Use `@/features/auth/hooks/useAuth` style absolute imports for **cross-feature** imports (importing one feature's public API from another, or from `src/app/`)
- Use relative paths (`../`, `./`) for **intra-feature** imports (a hook importing its own feature's service or types)
- No enforced import-order plugin; imports are generally grouped by: 1) `'use client'` directive (if present), 2) external packages, 3) `@/` absolute imports, 4) relative imports — but this is observed convention, not lint-enforced

## Error Handling

**API/network errors:**
- Caught with try/catch inside hook `useCallback` bodies; failure sets a local `error` string in hook state (not thrown further up to a component)
- Error messages shown to users are in **Portuguese (pt-BR)**: `'Erro ao enviar mensagem. Tente novamente.'`, `'Erro ao criar o perfil. Tente novamente.'`
- All caught exceptions are logged via `console.error` with a descriptive prefix: `console.error('Error sending message:', error)`, `console.error('Error loading conversation:', error)`
- React Query mutations use the `onError` callback to set a local form-error string rather than letting the mutation's `error` object leak into the UI directly — see `errorMessage(err, fallback)` helper pattern in `src/features/portal-coaching/hooks/useCoaching.ts:9-14`, which narrows `AxiosError` and falls back to a Portuguese default when the backend gives no `error` field
- Axios 401 handling is centralized in `src/shared/lib/apiClient.ts` request/response interceptors (token refresh + queued-request replay), not duplicated per feature — see Architecture docs for the full flow. One documented exception: `runmidApiClient`'s interceptor explicitly skips auto-refresh when the backend returns `code: 'REAUTH_REQUIRED'`, with an inline comment explaining why auto-refresh would be wrong there (`src/shared/lib/apiClient.ts:176-189`)
- No global React error boundary (no `error.tsx`/`global-error.tsx` found under `src/app/`); failures are handled locally per hook/component

**Form validation:**
- Zod schemas with `.refine()`/`.superRefine()` for cross-field or format validation; validation messages are pt-BR user-facing strings (see `src/features/waitlist/waitlist.schema.ts`)
- Inferred types exported alongside the schema: `export type WaitlistInput = z.infer<typeof waitlistSchema>`
- A separate `to<Entity>Payload()` transform function converts the validated form shape into the API request shape (normalizing case, stripping non-digits, etc.) rather than doing that work inside the schema's `.transform()` — this keeps the form's input/output type identical for `zodResolver` (explicit comment in `src/features/waitlist/waitlist.schema.ts:3-6`)

**Rate limiting / special-case errors:**
- Domain-specific error branches are handled explicitly before falling back to a generic message — e.g. `useChat.sendMessage` checks for a 429 response and shows a dedicated upgrade-prompt message with an `action` CTA instead of the generic error string (`src/features/chat/hooks/useChat.ts:193-220`)

## Logging

- `console.error` for every caught exception, always with a short descriptive label as the first argument
- No structured logging library, no server-side logging framework
- No `console.log` left in production code paths beyond the 27 total `console.*` call sites in `src/` (mostly `console.error`)

## Comments

**When to comment:**
- Non-obvious logic gets an inline `//` explanation directly above it, often multi-line, explaining the *why* rather than the *what* — this is the dominant comment style in the newer portal/chat/apiClient code (see the REAUTH_REQUIRED explanation in `src/shared/lib/apiClient.ts:176-189`, the youtube-URL safety checks in `src/features/chat/hooks/useChat.ts:26-58`, the zod/payload split in `src/features/waitlist/waitlist.schema.ts:3-6`)
- Section-divider comments inside barrel files: `// Components`, `// Hooks`, `// Services`, `// Types`, `// Utils` (see `src/features/chat/index.ts`, `src/features/auth/index.ts`)
- Security- or data-sensitive decisions are commented with explicit rationale, not just a description (e.g. why portal tokens use a separate storage key — `src/shared/lib/apiClient.ts:297-301`)

**JSDoc:**
- Used selectively, not project-wide. Concentrated in: `src/features/strava/services/stravaApi.ts` (`/** ... */` blocks on each exported method describing flow semantics — LOGIN vs ATTACH, auth requirements), `src/features/whatsapp-cta/**`, and static legal pages (`src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, `src/app/data-deletion/page.tsx`)
- Most hooks/services/components have **no JSDoc** — rely on TypeScript types and inline `//` comments instead
- Not enforced by lint; apply JSDoc only where a method's flow/precondition isn't obvious from its name and types (auth flows, OAuth exchanges, anything with a non-obvious backend contract)

## Function Design

- Hooks and services favor one `useCallback`/mutation per discrete action rather than a single catch-all handler with a mode flag
- Parameters: plain positional args for 1-2 simple params (`loadConversation(id: string)`); a single destructured object for 3+ params or when some are optional (`sendMessage({ message, image, conversationId })` request-object types, mutation `mutationFn: ({ slug, input }) => ...`)
- Return values: hooks return a flat object combining state fields and action functions (not nested) — e.g. `useChat` returns `{ messages, isLoading, error, conversationId, sendMessage, loadConversation, clearMessages, setMessages, setConversationId }`
- Service (`*Api`) methods always `return response.data` — never the raw axios response

## Module Design

**Exports:**
- Named exports throughout; no default exports except the root `apiClient` default export in `src/shared/lib/apiClient.ts` (kept alongside its named exports for backward compatibility) and Next.js page components (`export default function Page()`, required by the App Router)
- Each feature module's public surface is defined by its `index.ts` barrel: components, services, hooks, utils, then types, in that order, each under its own `// SectionName` comment heading

**Barrel files:**
- Every feature under `src/features/*` has a top-level `index.ts` that re-exports its public API; cross-feature and `src/app/` imports always go through this barrel (`@/features/chat`), never a deep path like `@/features/chat/hooks/useChat`
- Nested component groups also get their own barrel (`src/features/chat/components/Sidebar/index.ts`)
- Consumers inside the same feature import directly via relative paths, bypassing the barrel

## Styling

- Tailwind CSS utility classes directly in JSX `className`; `cn()` (clsx + tailwind-merge) used whenever classes are conditional or merged with a `className` prop
- `class-variance-authority` (`cva`) for components with variant/size props (see `src/components/ui/button.tsx`)
- Custom design tokens referenced as CSS variables: `var(--background)`, `var(--foreground)`, `var(--accent)`, `var(--border)`
- Dark mode via `darkMode: 'class'` in `tailwind.config.ts`
- No default `border border-border` on cards/containers — borders are used only for real semantic separation, not as a default framing device (explicit team preference)

## Component Patterns

- Named function declarations only: `export function ComponentName() {}`, never `const ComponentName = () => {}`
- UI primitives (`src/components/ui/`) use `React.forwardRef` + `.displayName` (see `src/components/ui/button.tsx:35-47`)
- Every client component file starts with the `'use client'` directive on line 1
- Page components use `export default function PageName()` per Next.js App Router convention
- Props interface is declared inline, directly above the component, in the same file (not in a separate types file unless shared across multiple components)
- Destructure props directly in the function signature: `function ChatInput({ onSend, disabled }: ChatInputProps)`
- Optional props use `?`: `disabled?: boolean`

## Language

- UI text (buttons, labels, errors, placeholders, toasts) is written in **Portuguese (pt-BR)**
- Code identifiers (variables, functions, types, file names) are in **English**
- Comments are in **English**, even in files whose UI strings are pt-BR

## Hook Patterns

- Manual state hooks (chat, onboarding) use `useState` + `useCallback`, with all state updates in functional form: `setState((prev) => ({ ...prev, field: value }))`
- Server-state hooks (portal/coaching, auth, settings integrations) use React Query (`useQuery`/`useMutation`/`useQueryClient`) exclusively — no manual `useState`+`useEffect` data fetching in newer features
- Query key factories (`<feature>Keys`) are exported from the hook file so other hooks/features can invalidate the same cache entries
- Optimistic UI: update local state immediately (e.g. push the user's chat message before the API responds), then reconcile or roll back based on the API result

---

*Convention analysis: 2026-12-26*
