'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useMyGroup } from '@/features/my-group'
import { typeMeta, DOW } from '@/features/my-group/utils/workoutType'
import { useStrava } from '@/features/strava/hooks/useStrava'
import { useGarmin } from '@/features/garmin/hooks/useGarmin'
import { useGoogleHealth } from '@/features/google-health/hooks/useGoogleHealth'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'
import { ONBOARDING_THEME } from '../theme'
import styles from './AhaMomentScreen.module.css'

// The backend resolves profile → classification → group in one
// synchronous request (see training.Handler.SaveProfile) — this is a
// deliberately fast, sharp narration, not a simulation of real async work.
const STAGE_MS = 820
const CELEBRATE_MS = 1200
const RUN_MS = 680

const STAGES = [
  { line: 'Salvando seu perfil…', sub: 'Guardando tudo que você nos contou.' },
  { line: 'Classificando seu nível…', sub: 'Seu tempo nos 3 km define o ponto de partida.' },
  { line: 'Criando seu plano…', sub: 'Treinos na medida do seu momento.' },
  { line: 'Plano encontrado!', sub: 'Sua primeira semana está pronta.' },
]

const MILESTONE_LABELS = ['', 'PERFIL', 'NÍVEL', 'PLANO', 'SEMANA 1']
const FRACS = [0, 0.25, 0.5, 0.75, 1]
const LINE_X1 = 24
const LINE_X2 = 376
const LINE_Y = 40

function xFor(frac: number): number {
  return LINE_X1 + (LINE_X2 - LINE_X1) * frac
}

type IntegrationKey = 'strava' | 'garmin' | 'ghealth'

function StravaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#FFFFFF"
        d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169z"
      />
    </svg>
  )
}
function GarminIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#FFFFFF"
        d="M12 3.2 L21.4 20.3 Q21.8 21 21 21 L3 21 Q2.2 21 2.6 20.3 L11.2 3.2 Q11.6 2.5 12 3.2 Z"
      />
    </svg>
  )
}
function GoogleHealthIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M12 11.4 L12 2.4 A9.6 9.6 0 0 1 21.6 11.4 Z" />
      <path fill="#34A853" d="M12.6 12 L21.6 12 A9.6 9.6 0 0 1 12.6 21.6 Z" />
      <path fill="#FBBC04" d="M12 12.6 L12 21.6 A9.6 9.6 0 0 1 2.4 12.6 Z" />
      <path fill="#EA4335" d="M11.4 12 L2.4 12 A9.6 9.6 0 0 1 11.4 2.4 Z" />
    </svg>
  )
}
function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M3.5 8.5 L6.8 11.8 L12.5 4.8"
        fill="none"
        stroke="#06230F"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface IntegrationDef {
  key: IntegrationKey
  name: string
  tile: string
  desc: string
  icon: React.ReactNode
  isConnected: boolean
  connect: () => void
}

interface AhaMomentScreenProps {
  // Where "Continuar" with no integration selected lands — /chat right
  // after onboarding, back to /group when this runs as the "complete
  // seu teste de 3km" retry flow's finishing beat.
  returnTo?: string
}

export function AhaMomentScreen({ returnTo = '/chat' }: AhaMomentScreenProps) {
  const router = useRouter()
  const { myGroup } = useMyGroup()
  const strava = useStrava()
  const garmin = useGarmin()
  const googleHealth = useGoogleHealth()

  const [stage, setStage] = useState(0) // 0 = not started, 1..4 = narration stages
  const [celebrate, setCelebrate] = useState(false)
  const [finishLit, setFinishLit] = useState(false)
  const [sceneCollapsed, setSceneCollapsed] = useState(false)
  const [weekShown, setWeekShown] = useState(false)
  const [showIntegrations, setShowIntegrations] = useState(false)
  const [selected, setSelected] = useState<Set<IntegrationKey>>(new Set())

  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const timers: ReturnType<typeof setTimeout>[] = []
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))

    at(80, () => setStage(1))
    at(80 + STAGE_MS, () => setStage(2))
    at(80 + STAGE_MS * 2, () => setStage(3))
    at(80 + STAGE_MS * 3, () => {
      setStage(4)
      setCelebrate(true)
    })
    at(80 + STAGE_MS * 3 + RUN_MS + 40, () => setFinishLit(true))
    at(80 + STAGE_MS * 3 + CELEBRATE_MS, () => {
      setSceneCollapsed(true)
      setWeekShown(true)
    })

    return () => timers.forEach(clearTimeout)
  }, [])

  const activeStage = stage > 0 ? STAGES[Math.min(stage, 4) - 1] : null
  const isFinal = stage === 4
  const frac = FRACS[Math.min(stage, 4)]

  const semana1 =
    myGroup?.grupo.planoDias?.find((s) => s.numero === 1) ?? myGroup?.grupo.planoDias?.[0]

  const integrations: IntegrationDef[] = [
    {
      key: 'strava',
      name: 'Strava',
      tile: '#FC4C02',
      desc: 'Sincronize suas corridas, rotas e histórico',
      icon: <StravaIcon />,
      isConnected: strava.isConnected,
      connect: strava.connect,
    },
    {
      key: 'garmin',
      name: 'Garmin',
      tile: '#007CC3',
      desc: 'Atividades, sono e VO2max do seu relógio',
      icon: <GarminIcon />,
      isConnected: garmin.isConnected,
      connect: garmin.connect,
    },
    ...(GOOGLE_INTEGRATION_ENABLED
      ? [
          {
            key: 'ghealth' as const,
            name: 'Google Health',
            tile: '#F0F0F3',
            desc: 'Dados de saúde, sono e frequência cardíaca',
            icon: <GoogleHealthIcon />,
            isConnected: googleHealth.isConnected,
            connect: googleHealth.connect,
          },
        ]
      : []),
  ]

  function toggleIntegration(key: IntegrationKey) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function handleIntegrationsContinue() {
    // Each connection is its own OAuth redirect — connect to the first
    // selected one now; the rest stay reachable from Configurações
    // afterward (chaining several redirects in one go is a separate,
    // bigger piece of plumbing this cut doesn't take on).
    const first = integrations.find((i) => selected.has(i.key))
    if (first) {
      first.connect()
      return
    }
    router.push(returnTo)
  }

  return (
    <div className="relative min-h-screen bg-[var(--ob-bg)] overflow-hidden" style={ONBOARDING_THEME}>
      <div
        className="pointer-events-none absolute inset-x-0 -top-24 h-[480px] opacity-60 blur-[10px]"
        style={{ background: 'radial-gradient(circle at 50% 20%, var(--ob-green-glow), transparent 65%)' }}
      />

      <div className={styles.shell}>
        <div className={styles.brandRow}>
          <span className={styles.brand}>
            <span className={styles.brandDot} />
            RunMind
          </span>
        </div>

        {!weekShown && !showIntegrations && (
          <div className={styles.narration} aria-live="polite">
            <div className={styles.kili}>
              <span className={cn(styles.kiliAvatar, stage > 0 && !isFinal && styles.working)}>K</span>
              Kili está traçando seu caminho
            </div>
            {activeStage && (
              <>
                <p key={`line-${stage}`} className={cn(styles.line, styles.in, isFinal && styles.final)}>
                  {activeStage.line}
                </p>
                <p key={`sub-${stage}`} className={cn(styles.subline, styles.in)}>
                  {activeStage.sub}
                </p>
              </>
            )}
          </div>
        )}

        {!weekShown && !showIntegrations && (
          <div className={cn(styles.scene, sceneCollapsed && styles.collapsed, celebrate && styles.celebrate)}>
            <svg className={styles.svg} viewBox="0 0 400 90" aria-hidden="true">
              <path className={styles.trackOutline} d={`M ${LINE_X1} ${LINE_Y} L ${LINE_X2} ${LINE_Y}`} />
              <path
                className={styles.routeProgress}
                pathLength={100}
                style={{ strokeDashoffset: 100 - 25 * Math.min(stage, 4) }}
                d={`M ${LINE_X1} ${LINE_Y} L ${LINE_X2} ${LINE_Y}`}
              />
              <line className={styles.tick} x1={LINE_X1} y1={LINE_Y - 8} x2={LINE_X1} y2={LINE_Y + 8} />
              <g className={cn(styles.finish, finishLit && styles.lit)}>
                <line className={styles.finishLine} x1={LINE_X2} y1={LINE_Y - 8} x2={LINE_X2} y2={LINE_Y + 8} />
              </g>
              <g>
                {FRACS.map((f, i) => {
                  const lit = i <= stage
                  const x = xFor(f)
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={LINE_Y}
                      r={2.5}
                      className={cn(styles.node, lit && styles.lit)}
                    />
                  )
                })}
                {FRACS.map((f, i) => {
                  if (i === 0) return null
                  const lit = i <= stage
                  const x = xFor(f)
                  const isLast = i === 4
                  return (
                    <text
                      key={i}
                      x={isLast ? x + 2 : x}
                      y={LINE_Y + 24}
                      textAnchor={isLast ? 'end' : 'middle'}
                      className={cn(styles.km, lit && styles.lit)}
                    >
                      {MILESTONE_LABELS[i]}
                    </text>
                  )
                })}
              </g>
              <g style={{ transition: `transform ${RUN_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`, transform: `translate(${xFor(frac)}px, ${LINE_Y}px)` }}>
                <circle className={styles.runnerCore} r={4} />
              </g>
            </svg>
          </div>
        )}

        {weekShown && !showIntegrations && (
          <div className={cn(styles.revealStep, styles.show)}>
            <div className={styles.revealHead}>
              <div className={styles.revealEyebrow}>Seu caminho começa aqui</div>
              <h1 className={styles.revealTitle}>Semana 1</h1>
              <p className={styles.revealSub}>Sete dias desenhados pra você chegar no seu objetivo.</p>
            </div>
            <div className={styles.timeline}>
              {semana1?.dias.map((dia, i) => {
                const meta = typeMeta(dia.tipo)
                const isRest = dia.tipo === 'descanso'
                return (
                  <div key={i} className={cn(styles.day, isRest && styles.rest)} style={{ transitionDelay: `${0.09 * i + 0.12}s` }}>
                    <span className={styles.dayNode}>
                      <i style={{ background: meta.color, boxShadow: `0 0 8px ${meta.color}80` }} />
                    </span>
                    <div className={styles.dayCard}>
                      <div>
                        <div className={styles.dayType} style={{ color: isRest ? 'var(--ob-muted)' : meta.color }}>
                          {dia.titulo || meta.label}
                        </div>
                        <div className={styles.dayDesc}>{dia.descricao}{dia.km ? ` · ${dia.km}` : ''}</div>
                      </div>
                      <span className={styles.dayLabel}>{DOW[i]}</span>
                    </div>
                  </div>
                )
              })}
            </div>
            <button type="button" className={styles.cta} onClick={() => setShowIntegrations(true)}>
              Continuar
            </button>
            <p className={styles.ctaHint}>A Kili acompanha cada passo — é só chamar no chat.</p>
          </div>
        )}

        {showIntegrations && (
          <div className={cn(styles.revealStep, styles.show)}>
            <div className={styles.intHead}>
              <div className={styles.intEyebrow}>Último passo</div>
              <h1 className={styles.intTitle}>
                Pra Kili te ajudar no seu dia a dia, quais apps você quer conectar?
              </h1>
              <p className={styles.intSub}>
                Você pode conectar mais de um — e pode trocar isso depois em Configurações.
              </p>
            </div>
            <div className={styles.intList}>
              {integrations.map((it) => (
                <button
                  key={it.key}
                  type="button"
                  className={cn(styles.intCard, selected.has(it.key) && styles.selected)}
                  aria-pressed={selected.has(it.key)}
                  onClick={() => toggleIntegration(it.key)}
                >
                  <span className={styles.intTile} style={{ background: it.tile }}>
                    {it.icon}
                  </span>
                  <span className={styles.intInfo}>
                    <span className={styles.intName}>{it.name}</span>
                    <span className={styles.intDesc}>{it.desc}</span>
                  </span>
                  <span className={styles.intCheck}>
                    <CheckIcon />
                  </span>
                </button>
              ))}
            </div>
            <button type="button" className={styles.cta} onClick={handleIntegrationsContinue}>
              Continuar
            </button>
            <p className={styles.ctaHint}>Cada conexão abre o login do serviço, uma de cada vez.</p>
          </div>
        )}
      </div>
    </div>
  )
}
