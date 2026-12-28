import type { CSSProperties } from 'react'

// Shared dark palette for the "cartões deslizantes" onboarding redesign.
// Applied as inline CSS custom properties on each top-level screen
// (OnboardingFlow, AhaMomentScreen) so every nested component can reference
// the same tokens via `var(--ob-*)` without redeclaring hex values.
const vars: Record<string, string> = {
  '--ob-bg': '#0B0C1D',
  '--ob-card': 'rgba(30,33,64,0.55)',
  '--ob-card-solid': '#1E2140',
  '--ob-border': 'rgba(255,255,255,0.08)',
  '--ob-chip-border': '#383C66',
  '--ob-chip-border-hover': '#4A4E80',
  '--ob-text': '#F2F3F7',
  '--ob-muted': '#9296B3',
  '--ob-muted-dim': '#5C6089',
  '--ob-green': '#00DB4D',
  '--ob-green-dark': '#00B543',
  '--ob-green-soft': 'rgba(0,219,77,0.14)',
  '--ob-green-glow': 'rgba(0,219,77,0.35)',
}

export const ONBOARDING_THEME = vars as CSSProperties
