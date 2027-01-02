// Fixed launch moment expressed with its own UTC-03:00 offset, so this
// never depends on the visitor's or the server's local timezone.
// NEXT_PUBLIC_LAUNCH_AT (ISO with offset, inlined at build time) overrides it
// only in the staging build, to rehearse the real launch; production builds
// do not set it and keep 04/01/2027 00:00 BRT.
export const LAUNCH_AT = new Date(
  process.env.NEXT_PUBLIC_LAUNCH_AT || '2027-01-04T00:00:00-03:00',
).getTime()
