'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useMyGroup } from '@/features/my-group'
import { typeMeta } from '@/features/my-group/utils/workoutType'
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

interface AhaMomentScreenProps {
  // Where "Continuar" lands — /chat right after onboarding, back to
  // /group when this runs as the "complete seu teste de 3km" retry
  // flow's finishing beat.
  returnTo?: string
}

export function AhaMomentScreen({ returnTo = '/chat' }: AhaMomentScreenProps) {
  const router = useRouter()
  const { myGroup } = useMyGroup()

  const [stage, setStage] = useState(0) // 0 = not started, 1..4 = narration stages
  const [celebrate, setCelebrate] = useState(false)
  const [finishLit, setFinishLit] = useState(false)
  const [sceneCollapsed, setSceneCollapsed] = useState(false)
  const [weekShown, setWeekShown] = useState(false)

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

        {!weekShown && (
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

        {!weekShown && (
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

        {weekShown && (
          <div className={cn(styles.revealStep, styles.show)}>
            <div className={styles.revealHead}>
              <div className={styles.revealEyebrow}>Seu caminho começa aqui</div>
              <h1 className={styles.revealTitle}>Semana 1</h1>
              <p className={styles.revealSub}>Sete treinos desenhados pra você chegar no seu objetivo.</p>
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
                      {/* "Treino N", not a weekday — the plan doesn't know
                          which calendar day each session lands on. */}
                      <span className={styles.dayLabel}>TREINO {i + 1}</span>
                    </div>
                  </div>
                )
              })}
            </div>
            <button type="button" className={styles.cta} onClick={() => router.push(returnTo)}>
              Continuar
            </button>
            <p className={styles.ctaHint}>A Kili acompanha cada passo — é só chamar no chat.</p>
          </div>
        )}
      </div>
    </div>
  )
}
