'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { InstallPWAButton } from '@/components/InstallPWAButton'
import { LaunchCountdown, LoginModal, WaitlistModal } from '@/features/waitlist'

// Runmind Logo
function RunmindLogo({ size = 40 }: { size?: number }) {
  return <img src="/brand/runmind-logo.svg" alt="Runmind" width={size} height={size} />
}

// Check icon for pricing
function CheckIcon({ color = '#14162E' }: { color?: string }) {
  return (
    <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
      <path d="M1.5 4.5 L3.5 6.5 L7.5 2.5" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

// X icon for pricing
function XIcon() {
  return (
    <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
      <path d="M2 7 L7 2 M2 2 L7 7" stroke="#A8ADBE" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  )
}

// Arrow icon
function ArrowIcon({ color = 'white' }: { color?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 8 H13 M9 4 L13 8 L9 12" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

// Play icon
function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6.5" stroke="#14162E" strokeWidth="1.5"/>
      <path d="M6.5 5.5 L10.5 8 L6.5 10.5 Z" fill="#14162E"/>
    </svg>
  )
}

// Star icon
function StarIcon() {
  return <span className="text-[#00DB4D] text-sm">★</span>
}

// Feature Card Component
function FeatureCard({
  icon,
  title,
  description,
  tag,
}: {
  icon: React.ReactNode
  title: string
  description: string
  tag?: string
}) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[rgba(20,22,46,0.08)] bg-white p-6 sm:p-8 lg:p-10 transition-all hover:-translate-y-1">
      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#00DB4D] transform scale-x-0 origin-left transition-transform duration-300 group-hover:scale-x-100" />
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F6F7] border border-[rgba(20,22,46,0.08)] transition-all group-hover:bg-[rgba(0,219,77,0.1)] group-hover:border-[rgba(0,219,77,0.3)]">
        {icon}
      </div>
      <h3 className="mb-2 font-display text-[17px] font-bold text-[#14162E]">{title}</h3>
      <p className="text-[13.5px] leading-relaxed text-[#6B7088]">{description}</p>
      {tag && (
        <span className="mt-auto self-start pt-4">
          <span className="inline-block px-3 py-1 rounded-full bg-[#F5F6F7] border border-[rgba(20,22,46,0.08)] text-[10px] font-bold tracking-[0.14em] uppercase text-[#A8ADBE]">
            {tag}
          </span>
        </span>
      )}
    </div>
  )
}

// Pricing Card
function PricingCard({
  badge,
  name,
  price,
  intervalLabel = '/mês',
  subtitle,
  features,
  featured = false,
  disabled = false,
  onSelect,
}: {
  badge: string
  name: string
  price: string
  intervalLabel?: string
  subtitle: string
  features: { text: string; included: boolean }[]
  featured?: boolean
  disabled?: boolean
  onSelect?: () => void
}) {
  return (
    <div
      aria-disabled={disabled || undefined}
      className={`flex flex-col rounded-[20px] p-6 sm:p-7 border-[1.5px] relative overflow-hidden transition-all ${
      disabled
        ? 'opacity-50 grayscale select-none cursor-not-allowed'
        : 'hover:-translate-y-1 hover:shadow-[0_16px_48px_rgba(20,22,46,0.1)]'
    } ${
      featured
        ? 'bg-[#14162E] border-[#14162E]'
        : 'bg-white border-[rgba(20,22,46,0.08)]'
    }`}>
      <span className={`self-start inline-block mb-5 px-3 py-1 rounded-full text-[10px] font-bold tracking-[0.14em] uppercase ${
        featured
          ? 'bg-[rgba(0,219,77,0.15)] text-[#00DB4D] border border-[rgba(0,219,77,0.3)]'
          : 'bg-[rgba(0,219,77,0.1)] text-[#14162E] border border-[rgba(0,219,77,0.3)]'
      }`}>
        {badge}
      </span>
      <h3 className={`font-display font-bold text-xl mb-1 ${featured ? 'text-white' : 'text-[#14162E]'}`}>{name}</h3>
      <div className={`font-display font-extrabold text-[40px] tracking-tight leading-none mt-5 mb-1 ${featured ? 'text-white' : 'text-[#14162E]'}`}>
        {price}
        <span className={`text-sm font-normal ml-0.5 ${featured ? 'text-white/40' : 'text-[#6B7088]'}`}>{intervalLabel}</span>
      </div>
      <p className={`text-xs mb-7 min-h-[32px] ${featured ? 'text-white/35' : 'text-[#A8ADBE]'}`}>{subtitle}</p>
      <div className={`h-px mb-6 ${featured ? 'bg-white/[0.08]' : 'bg-[rgba(20,22,46,0.08)]'}`} />
      <ul className="flex flex-col gap-3 mb-8">
        {features.map((feature, i) => (
          <li key={i} className={`flex items-start gap-2.5 text-[13px] leading-relaxed ${
            feature.included
              ? (featured ? 'text-white/75' : 'text-[#14162E]')
              : 'text-[#A8ADBE]'
          }`}>
            <div className={`w-[18px] h-[18px] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
              feature.included
                ? (featured ? 'bg-[rgba(0,219,77,0.15)] border border-[rgba(0,219,77,0.3)]' : 'bg-[rgba(0,219,77,0.1)] border border-[rgba(0,219,77,0.3)]')
                : 'bg-[rgba(0,0,0,0.04)] border border-[rgba(20,22,46,0.08)]'
            }`}>
              {feature.included ? <CheckIcon color={featured ? '#00DB4D' : '#14162E'} /> : <XIcon />}
            </div>
            {feature.text}
          </li>
        ))}
      </ul>
      {onSelect && !disabled && (
        <button
          type="button"
          onClick={onSelect}
          className="mt-auto w-full rounded-xl bg-[#00DB4D] py-3 text-center font-display text-[18px] font-extrabold text-[#14162E] transition-colors hover:bg-[#00C445] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14162E] focus-visible:ring-offset-2"
        >
          Gratuito
        </button>
      )}
    </div>
  )
}

// "Primeiro pelotão" call to action shown at the end of each section
interface PelotaoCTAProps {
  onClick: () => void
  dark?: boolean
  title?: string
  description?: string
  buttonText?: string
}

function PelotaoCTA({
  onClick,
  dark = false,
  title = 'Faça parte do primeiro pelotão!',
  description = 'Garanta seu lugar entre os primeiros corredores da Runmind.',
  buttonText = 'Quero fazer parte',
}: PelotaoCTAProps) {
  return (
    <div className={`mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 rounded-2xl px-6 py-5 sm:px-8 sm:py-6 text-center sm:text-left ${
      dark ? 'bg-white/[0.04] border border-white/10' : 'bg-[#14162E]'
    }`}>
      <div className="flex flex-col gap-4">
        <div>
          <p className="font-display font-bold text-[17px] sm:text-[19px] text-white">{title}</p>
          <p className="mt-1 text-[13px] sm:text-[14px] font-light text-white/55">{description}</p>
        </div>
        <LaunchCountdown dark />
      </div>
      <button
        type="button"
        onClick={onClick}
        className="inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-full bg-[#00DB4D] px-7 py-3.5 text-[14px] font-bold text-[#14162E] transition-all hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(0,219,77,0.35)] whitespace-nowrap"
      >
        {buttonText}
        <ArrowIcon color="#14162E" />
      </button>
    </div>
  )
}

// Testimonial Card
function TestimonialCard({
  text,
  name,
  role,
  initial,
  gradientFrom,
  gradientTo
}: {
  text: React.ReactNode
  name: string
  role: string
  initial: string
  gradientFrom: string
  gradientTo: string
}) {
  return (
    <div className="bg-white/[0.04] border border-white/[0.07] rounded-2xl p-5 sm:p-6 lg:p-8 transition-all hover:border-[rgba(0,219,77,0.25)]">
      <div className="flex gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <StarIcon key={i} />
        ))}
      </div>
      <p className="text-[13px] sm:text-sm font-light leading-[1.75] text-white/65 mb-5 sm:mb-6">{text}</p>
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-[13px] text-[#14162E] flex-shrink-0"
          style={{ background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }}
        >
          {initial}
        </div>
        <div>
          <div className="font-display font-semibold text-sm text-white">{name}</div>
          <div className="text-[11px] text-white/30">{role}</div>
        </div>
      </div>
    </div>
  )
}

// FAQ Item (accordion)
function FAQItem({
  question,
  answer
}: {
  question: string
  answer: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="bg-white rounded-2xl border-[1.5px] border-[rgba(20,22,46,0.08)] overflow-hidden transition-all hover:border-[rgba(0,219,77,0.3)]">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-4 text-left px-5 sm:px-7 py-5 sm:py-6"
      >
        <span className="font-display font-semibold text-[14.5px] sm:text-base text-[#14162E]">{question}</span>
        <span className={`flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F5F6F7] border border-[rgba(20,22,46,0.08)] flex items-center justify-center text-[#14162E] text-base font-light transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>
          +
        </span>
      </button>
      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <p className="px-5 sm:px-7 pb-5 sm:pb-6 text-[13px] sm:text-[13.5px] font-light leading-relaxed text-[#6B7088]">
            {answer}
          </p>
        </div>
      </div>
    </div>
  )
}

const howItWorksSteps = [
  {
    num: 1,
    title: 'Conecte seus dados com a Runmind',
    desc: 'Conecte seus dados com a Runmind em poucos cliques. Seu histórico de corridas — pace, distância, frequência cardíaca e muito mais — passa a alimentar seu plano.',
  },
  {
    num: 2,
    title: 'Converse com seu Coach',
    desc: 'Diga seu objetivo: "quero correr uma meia maratona em maio" ou "preciso melhorar meu pace". Seu Coach usa seus dados reais para criar uma estratégia personalizada.',
  },
  {
    num: 3,
    title: 'Receba seu plano e treine',
    desc: 'Plano semanal com treinos detalhados. A cada corrida completa, seu Coach ajusta o plano com base na sua evolução real. Seu coach evolui junto com você.',
  }
]

const faqs: { question: string; answer: React.ReactNode }[] = [
  {
    question: 'Como funciona o plano de treino personalizado?',
    answer: 'A IA analisa seus dados do Strava (histórico de corridas, pace, frequência cardíaca) e cria um plano semanal adaptado ao seu nível e objetivo. A cada treino concluído, o plano é ajustado automaticamente com base na sua evolução real.'
  },
  {
    question: 'Preciso ter o Strava conectado para usar o Runmind?',
    answer: 'Sim, a conexão com o Strava é o que permite à IA acessar seus dados reais de treino. Sem essa integração, não é possível gerar planos personalizados nem fazer o acompanhamento automático da sua evolução.'
  },
  {
    question: 'Meus dados de treino ficam seguros?',
    answer: (
      <>
        Sim. Não vendemos seus dados. Compartilhamos apenas com processadores essenciais para o serviço funcionar (hospedagem, banco de dados, IA, envio de mensagens), todos sob contrato de proteção de dados — nunca para fins de publicidade. Veja a lista completa na nossa{' '}
        <Link href="/privacy" className="text-[#14162E] font-semibold underline hover:text-[#00B836]">
          política de privacidade
        </Link>
        .
      </>
    )
  },
  {
    question: 'O que são RunPoints?',
    answer: (
      <>
        RunPoints são seu crédito diário de interações com a IA — cada pergunta ou treino gerado consome RunPoints, que resetam todo dia. Veja os detalhes de cada plano na seção{' '}
        <a href="#plans" className="text-[#14162E] font-semibold underline hover:text-[#00B836]">
          Planos
        </a>
        .
      </>
    )
  },
  {
    question: 'Posso usar o Runmind sem pagar nada?',
    answer: 'Sim, o plano gratuito dá acesso ao chat com IA, criação de planos de treino e integração com Strava, com um limite diário de RunPoints. Você pode fazer upgrade a qualquer momento para ter mais interações por dia.'
  },
  {
    question: 'O Runmind substitui um treinador humano?',
    answer: 'O Runmind foi criado para ser um coach de corrida com IA disponível 24/7, acessível e orientado por dados. Para a maioria dos corredores amadores, ele entrega o nível de personalização que normalmente só um treinador humano caro ofereceria.'
  },
  {
    question: 'Funciona para iniciantes ou só para corredores experientes?',
    answer: 'Funciona para os dois. A IA adapta o plano ao seu nível atual, seja você iniciante correndo os primeiros quilômetros ou um corredor experiente buscando um PR em meia maratona ou maratona.'
  },
  {
    question: 'Como entro em contato se tiver um problema?',
    answer: 'Você pode conversar diretamente com a IA pelo chat dentro do app ou pelo WhatsApp a qualquer momento. Para outras questões, escreva para contato@runmind.com.br.'
  }
]

const proFeatures = [
  { text: '100 RunPoints por dia', included: true },
  { text: '10 anexos por dia', included: true },
  { text: 'Conecte seus dados com a Runmind', included: true },
  { text: 'Modelo inteligente', included: true },
]

const proPlans = [
  { badge: 'Mensal', name: 'Pro Mensal', price: 'R$ 39,90', subtitle: 'Cobrado mensalmente', featured: false },
  { badge: 'Economize 25%', name: 'Pro Semestral', price: 'R$ 29,90', subtitle: 'R$ 179,40 a cada 6 meses', featured: false },
  { badge: 'Maior economia', name: 'Pro Anual', price: 'R$ 19,90', subtitle: 'R$ 238,80 por ano · metade do preço do mensal', featured: true },
]

// Brand icons from Simple Icons (CC0, simpleicons.org). Apple Health and Google Health use the parent company mark.
const dataSources = [
  {
    name: 'WhatsApp',
    color: '#25D366',
    path: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
  },
  {
    name: 'Strava',
    color: '#FC4C02',
    path: 'M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169',
  },
  {
    name: 'Google Health',
    color: '#4285F4',
    path: 'M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z',
  },
  {
    name: 'Garmin',
    color: '#000000',
    path: 'M6.265 12.024a.289.289 0 0 0-.236-.146h-.182a.289.289 0 0 0-.234.146l-1.449 3.025c-.041.079.004.138.094.138h.335c.132 0 .193-.061.228-.134.037-.073.116-.234.13-.266.02-.045.083-.071.175-.071h1.559c.089 0 .148.016.175.071.018.035.098.179.136.256a.24.24 0 0 0 .234.142h.486c.089 0 .13-.069.098-.132-.034-.061-1.549-3.029-1.549-3.029zm-.914 2.224c-.089 0-.132-.067-.094-.148l.571-1.222c.039-.081.1-.081.136 0l.555 1.222c.037.081-.006.148-.096.148H5.351zm12.105-2.201v3.001c0 .083.073.138.163.138h.396c.089 0 .163-.057.163-.146v-2.998c0-.089-.059-.163-.148-.163h-.411c-.09-.001-.163.054-.163.168zm-6.631 1.88c-.051-.073-.022-.154.063-.181 0 0 .342-.102.506-.25.165-.146.246-.36.246-.636a1 1 0 0 0-.096-.457.787.787 0 0 0-.27-.303 1.276 1.276 0 0 0-.423-.171c-.165-.035-.386-.047-.386-.047a8.81 8.81 0 0 0-.325-.008H8.495a.164.164 0 0 0-.163.163v2.998c0 .089.073.146.163.146h.388c.089 0 .163-.057.163-.146v-1.193s.002 0 .002-.002l.738-.002c.089 0 .205.061.258.134l.766 1.077c.071.096.138.132.228.132h.508c.089 0 .104-.085.073-.128-.032-.038-.794-1.126-.794-1.126zm-.311-.61a1.57 1.57 0 0 1-.213.028 8.807 8.807 0 0 1-.325.006h-.763a.164.164 0 0 1-.163-.163v-.608c0-.089.073-.163.163-.163h.762c.089 0 .236.004.325.006 0 0 .114.004.213.028a.629.629 0 0 1 .24.098.358.358 0 0 1 .126.148.473.473 0 0 1 0 .374.352.352 0 0 1-.126.148.617.617 0 0 1-.239.098zm11.803-1.439c-.089 0-.163.059-.163.146v1.919c0 .089-.051.11-.114.047l-1.921-1.992a.376.376 0 0 0-.276-.118h-.362c-.114 0-.163.061-.163.122v3.068c0 .061.059.12.148.12h.362c.089 0 .152-.049.152-.132l.002-2.021c0-.089.051-.11.114-.045l2.004 2.082a.36.36 0 0 0 .279.116h.272a.164.164 0 0 0 .163-.163v-2.986a.164.164 0 0 0-.163-.163h-.334zm-7.835 1.87c-.043.079-.116.077-.159 0l-.939-1.724a.262.262 0 0 0-.236-.146h-.51a.164.164 0 0 0-.163.163v2.996c0 .089.059.15.163.15h.317c.089 0 .154-.057.154-.142 0-.041.002-2.179.004-2.179.004 0 1.173 2.177 1.173 2.177a.105.105 0 0 0 .189 0s1.179-2.173 1.181-2.173c.004 0 .002 2.11.002 2.173 0 .087.069.142.159.142h.364c.089 0 .163-.045.163-.163V12.04a.164.164 0 0 0-.163-.163h-.488a.265.265 0 0 0-.244.142l-.967 1.729zM0 13.529c0 1.616 1.653 1.697 1.984 1.697 1.098 0 1.561-.297 1.58-.309a.29.29 0 0 0 .152-.264v-1.116a.186.186 0 0 0-.187-.187H2.151c-.104 0-.171.083-.171.187v.116c0 .104.067.187.171.187h.797a.14.14 0 0 1 .14.14v.52c-.157.065-.874.274-1.451.136-.836-.199-.901-.89-.901-1.096 0-.173.053-1.043 1.079-1.13.831-.071 1.378.264 1.384.268.098.051.199.014.254-.089l.104-.209c.043-.085.028-.175-.077-.246-.006-.004-.59-.319-1.494-.319C.055 11.813 0 13.354 0 13.529zm22.134-2.478h-2.165c-.079 0-.148-.039-.187-.108s-.039-.146 0-.215l1.084-1.874a.21.21 0 0 1 .187-.108.21.21 0 0 1 .187.108l1.084 1.874a.203.203 0 0 1 0 .215.22.22 0 0 1-.19.108zm1.488 3.447c.207 0 .378.169.378.378a.379.379 0 0 1-.378.378.379.379 0 0 1-.378-.378.38.38 0 0 1 .378-.378zm.002.7c.173 0 .305-.14.305-.321s-.13-.321-.305-.321-.307.14-.307.321c0 .18.13.321.307.321zm-.146-.543h.169c.102 0 .152.041.152.124 0 .071-.045.122-.114.122l.126.195h-.077l-.124-.195h-.061v.195h-.073v-.441h.002zm.073.189h.085c.055 0 .091-.012.091-.069 0-.051-.045-.065-.091-.065h-.085v.134z',
    // Wordmark: crop the viewBox to its bounds so it reads at the same height as the other icons
    viewBox: '0 8.6 24 6.8',
    width: 104,
  },
  {
    name: 'Apple Health',
    color: '#000000',
    path: 'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701',
  },
]

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [activeStep, setActiveStep] = useState(1)
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false)
  const handleCloseWaitlist = useCallback(() => setIsWaitlistOpen(false), [])
  const handleOpenWaitlist = useCallback(() => setIsWaitlistOpen(true), [])
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const handleCloseLogin = useCallback(() => setIsLoginOpen(false), [])
  const handleOpenLogin = useCallback(() => setIsLoginOpen(true), [])
  const handleLoginToSignUp = useCallback(() => {
    setIsLoginOpen(false)
    setIsWaitlistOpen(true)
  }, [])

  useEffect(() => {
    // If user is already logged in, redirect to chat
    const token = localStorage.getItem('runmind_access_token')
    if (token) {
      window.location.href = '/chat'
      return
    }

    setIsVisible(true)
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const tickerItems = [
    'Conecte seus dados com a Runmind', 'Converse com seu Coach', 'Coach 24/7 no WhatsApp', 'Seus dados, seu plano', 'Faça parte do primeiro pelotão'
  ]

  return (
    <div className="min-h-screen bg-white text-[#14162E]">
      <InstallPWAButton />
      <WaitlistModal isOpen={isWaitlistOpen} onClose={handleCloseWaitlist} />
      <LoginModal isOpen={isLoginOpen} onClose={handleCloseLogin} onSignUp={handleLoginToSignUp} />
      {/* Navigation */}
      <nav className={`fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-4 sm:px-6 lg:px-12 bg-white/95 backdrop-blur-xl border-b border-[rgba(20,22,46,0.08)] transition-shadow ${isScrolled ? 'shadow-[0_4px_24px_rgba(20,22,46,0.07)]' : ''}`} style={{ height: 'calc(68px + env(safe-area-inset-top, 0px))', paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <Link href="/" className="flex items-center gap-2 sm:gap-3">
          <RunmindLogo size={28} />
          <span className="font-display text-base sm:text-lg font-bold tracking-tight">Runmind</span>
        </Link>

        <ul className="hidden lg:flex items-center gap-9">
          <li><a href="#features" className="text-[13.5px] font-medium text-[#6B7088] hover:text-[#14162E] transition-colors">Funcionalidades</a></li>
          <li><a href="#how" className="text-[13.5px] font-medium text-[#6B7088] hover:text-[#14162E] transition-colors">Como funciona</a></li>
          <li><a href="#integrations" className="text-[13.5px] font-medium text-[#6B7088] hover:text-[#14162E] transition-colors">Integrações</a></li>
          <li><a href="#plans" className="text-[13.5px] font-medium text-[#6B7088] hover:text-[#14162E] transition-colors">Planos</a></li>
          <li><a href="#faq" className="text-[13.5px] font-medium text-[#6B7088] hover:text-[#14162E] transition-colors">Dúvidas</a></li>
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleOpenLogin}
            className="rounded-full bg-[#14162E] px-4 sm:px-6 py-2 sm:py-2.5 text-[12px] sm:text-[13.5px] font-semibold text-white transition-all hover:bg-[#1C2040] hover:-translate-y-0.5"
          >
            Entrar
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-dvh pt-[68px] overflow-hidden bg-white">
        {/* Background Effects */}
        <div className="absolute -top-[120px] -right-20 w-[700px] h-[700px] rounded-full bg-[radial-gradient(circle,rgba(0,219,77,0.07)_0%,transparent_70%)] pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(rgba(20,22,46,0.07) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 80% 80% at 75% 40%, black 0%, transparent 70%)',
          }}
        />

        <div className="relative border-b border-[rgba(20,22,46,0.06)] bg-white/80 px-4 py-4 sm:py-5">
          <LaunchCountdown align="center" />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12 min-h-[calc(100vh-68px)] flex items-center">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center w-full py-12 lg:py-20">
            {/* Left Content */}
            <div className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              {/* Badge */}
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 pl-2 bg-[rgba(0,219,77,0.1)] border border-[rgba(0,219,77,0.3)] rounded-full mb-5 sm:mb-7">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00DB4D] opacity-75"></span>
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#00DB4D]"></span>
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.15em] sm:tracking-[0.18em] uppercase text-[#14162E]">
                  100% no WhatsApp · sem app pra baixar
                </span>
              </div>

              {/* Title */}
              <h1 className="font-display font-extrabold text-[32px] sm:text-[42px] lg:text-[clamp(42px,5vw,64px)] leading-[1.1] sm:leading-[1.05] tracking-tight mb-5 sm:mb-6">
                Seu coach de corrida no <span className="text-[#00DB4D]">WhatsApp</span>.
              </h1>

              {/* Subtitle */}
              <p className="text-[15px] sm:text-[17px] font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088] max-w-[480px] mb-7 sm:mb-10">
                Conecte seu dispositivo uma vez. Depois é só perguntar: <em className="not-italic text-[#14162E] font-medium">&ldquo;que treino faço hoje?&rdquo;</em>, <em className="not-italic text-[#14162E] font-medium">&ldquo;terei apenas 30 min, o que fazer?&rdquo;</em>, <em className="not-italic text-[#14162E] font-medium">&ldquo;cria um plano pra meia maratona&rdquo;</em>. Seu coach IA responde com base nos seus dados pessoais.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-3.5 items-stretch sm:items-center">
                <button
                  type="button"
                  onClick={handleOpenWaitlist}
                  className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-[#00DB4D] px-6 sm:px-8 py-3.5 sm:py-4 text-[14px] sm:text-[15px] font-bold text-[#14162E] transition-all shadow-[0_4px_20px_rgba(0,219,77,0.35)] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(0,219,77,0.45)]"
                >
                  Faça parte do primeiro pelotão
                  <ArrowIcon color="#14162E" />
                </button>
                <a
                  href="#how"
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-[rgba(20,22,46,0.08)] px-5 sm:px-6 py-3.5 sm:py-4 text-[14px] sm:text-[15px] font-semibold text-[#14162E] transition-all hover:border-[#14162E] hover:bg-[#F5F6F7]"
                >
                  <PlayIcon />
                  Ver como funciona
                </a>
              </div>

              {/* Objection killer */}
              <p className="text-[12px] sm:text-[13px] text-[#6B7088] mt-3.5 sm:mt-4">
                Grátis pra começar · Sem cartão · Conecta em 2 minutos
              </p>

            </div>

            {/* Right Content - Phone Mockup */}
            <div className={`flex justify-center items-center relative transition-all duration-700 delay-150 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              {/* Glow */}
              <div className="absolute w-72 sm:w-80 h-[360px] sm:h-[400px] bg-[radial-gradient(ellipse,rgba(0,219,77,0.12)_0%,transparent_70%)] rounded-full top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

              {/* Float Card Left */}
              <div className="hidden sm:block absolute -left-4 lg:-left-16 top-[30%] bg-white rounded-[14px] p-3 lg:p-4 shadow-[0_8px_32px_rgba(20,22,46,0.12)] border border-[rgba(20,22,46,0.08)] animate-float z-10">
                <div className="text-[8px] lg:text-[9px] font-bold tracking-[0.16em] uppercase text-[#A8ADBE] mb-1">Pace médio</div>
                <div className="font-display font-bold text-lg lg:text-xl text-[#14162E] tracking-tight">
                  4:28<span className="text-[10px] lg:text-[11px] font-normal text-[#6B7088]">/km</span>
                </div>
                <div className="text-[9px] lg:text-[10px] font-medium text-[#00B836] mt-0.5">↑ 12s mais rápido</div>
              </div>

              {/* Float Card Right */}
              <div className="hidden sm:block absolute -right-4 lg:-right-12 bottom-[25%] bg-white rounded-[14px] p-3 lg:p-4 shadow-[0_8px_32px_rgba(20,22,46,0.12)] border border-[rgba(20,22,46,0.08)] animate-float animation-delay-2000 z-10">
                <div className="text-[8px] lg:text-[9px] font-bold tracking-[0.16em] uppercase text-[#A8ADBE] mb-1">Prontidão</div>
                <div className="font-display font-bold text-lg lg:text-xl text-[#14162E] tracking-tight">
                  94<span className="text-[10px] lg:text-[11px] font-normal text-[#6B7088]">%</span>
                </div>
                <div className="text-[9px] lg:text-[10px] font-medium text-[#00B836] mt-0.5">Ótimo para treinar</div>
              </div>

              {/* Phone — styled to evoke WhatsApp chat (without copying it literally) */}
              <div className="w-[260px] sm:w-[280px] bg-[#14162E] rounded-[38px] sm:rounded-[42px] border-2 border-white/10 overflow-hidden shadow-[0_0_0_8px_rgba(20,22,46,0.04),0_24px_48px_rgba(20,22,46,0.15)] sm:shadow-[0_0_0_10px_rgba(20,22,46,0.04),0_40px_80px_rgba(20,22,46,0.18),0_8px_24px_rgba(20,22,46,0.1)] relative z-0">
                {/* Notch */}
                <div className="bg-[#0A0C1A] h-7 flex items-center justify-center">
                  <div className="w-16 h-1.5 bg-white/10 rounded-full" />
                </div>

                {/* WhatsApp-style header */}
                <div className="bg-[#0B1416] px-4 py-3 flex items-center gap-3 border-b border-white/[0.04]">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00DB4D] to-[#00B836] flex items-center justify-center flex-shrink-0">
                    <RunmindLogo size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[13px] text-white leading-tight">Runmind Coach</div>
                    <div className="flex items-center gap-1 text-[10px] text-[#00DB4D]/80 leading-tight mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00DB4D]" />
                      online
                    </div>
                  </div>
                </div>

                {/* Chat surface — WhatsApp-ish dark green tint */}
                <div className="min-h-[480px] sm:min-h-[520px] flex flex-col" style={{ background: '#0E1A1F' }}>
                  <div className="p-3.5 flex flex-col gap-2 flex-1">
                    {/* User message */}
                    <div className="self-end max-w-[80%] px-3 py-2 bg-[#005C4B] text-white text-[11px] leading-relaxed rounded-lg rounded-br-sm shadow-sm">
                      Confere meus passos da semana
                      <span className="block text-[8.5px] text-white/55 text-right mt-1">15:42 ✓✓</span>
                    </div>

                    {/* Bot reply */}
                    <div className="self-start max-w-[85%] px-3 py-2 bg-[#1F2C32] text-white/90 text-[11px] leading-relaxed rounded-lg rounded-bl-sm shadow-sm">
                      <span className="text-[#00DB4D] font-semibold">📊 Passos da Semana</span>
                      <br />
                      Você fez <strong className="text-white">47.382 passos</strong> essa semana ✨
                      <div className="grid grid-cols-2 gap-1 mt-1.5 text-[10px]">
                        <div className="text-white/70">• Hoje: <strong className="text-white">3.465</strong></div>
                        <div className="text-white/70">• Ontem: <strong className="text-white">10.227</strong></div>
                        <div className="text-white/70">• Qua: <strong className="text-white">12.254</strong></div>
                        <div className="text-white/70">• Ter: <strong className="text-white">5.680</strong></div>
                      </div>
                      <span className="block text-[8.5px] text-white/55 text-right mt-1.5">15:42</span>
                    </div>

                    {/* User message */}
                    <div className="self-end max-w-[80%] px-3 py-2 bg-[#005C4B] text-white text-[11px] leading-relaxed rounded-lg rounded-br-sm shadow-sm">
                      Que treino faço hoje?
                      <span className="block text-[8.5px] text-white/55 text-right mt-1">15:43 ✓✓</span>
                    </div>

                    {/* Bot reply */}
                    <div className="self-start max-w-[85%] px-3 py-2 bg-[#1F2C32] text-white/90 text-[11px] leading-relaxed rounded-lg rounded-bl-sm shadow-sm">
                      Bem recuperado (HRV normal). Bora num <strong className="text-white">tempo run de 8km</strong> 💪
                      <div className="grid grid-cols-2 gap-1.5 mt-1.5">
                        <div className="bg-[#0E1A1F] rounded p-1.5">
                          <div className="text-[8px] uppercase tracking-wider text-white/50">Pace</div>
                          <div className="font-bold text-white text-sm">5:10<span className="text-[9px] text-white/40">/km</span></div>
                        </div>
                        <div className="bg-[#0E1A1F] rounded p-1.5">
                          <div className="text-[8px] uppercase tracking-wider text-white/50">Duração</div>
                          <div className="font-bold text-[#00DB4D] text-sm">~42<span className="text-[9px] text-white/40">min</span></div>
                        </div>
                      </div>
                      <span className="block text-[8.5px] text-white/55 text-right mt-1.5">15:43</span>
                    </div>
                  </div>

                  {/* WhatsApp-style input bar */}
                  <div className="px-3 pb-3 pt-1 flex items-center gap-2">
                    <div className="flex-1 bg-[#1F2C32] rounded-full px-3.5 py-2 flex items-center">
                      <span className="text-[10px] text-white/40">Mensagem</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#00A884] flex items-center justify-center flex-shrink-0">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="white" aria-hidden="true">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="bg-[#14162E] py-3.5 overflow-hidden border-y border-white/[0.04]">
        <div className="flex animate-ticker whitespace-nowrap">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span key={i} className="px-9 text-[11px] font-bold tracking-[0.28em] uppercase text-white/35">
              {item}
              <span className="text-[#00DB4D]/60 px-1">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20 lg:py-24 bg-[#F5F6F7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="mb-10 sm:mb-14">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-5 h-0.5 bg-[#00DB4D] rounded-full" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#14162E]">Funcionalidades</span>
            </div>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-[#14162E] leading-[1.15] sm:leading-[1.1] mb-3">
              Tudo que um corredor sério precisa
            </h2>
            <p className="text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088] max-w-[500px]">
              Quatro funcionalidades integradas para levar sua corrida ao próximo nível — com IA no centro de tudo.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 auto-rows-fr">
            <FeatureCard
              icon={<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M3 3 H14 C15.1 3 16 3.9 16 5 V12 C16 13.1 15.1 14 14 14 H7 L3 18 V5 C3 3.9 3.9 3 5 3Z" stroke="#14162E" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M7 8.5 H13 M7 11 H10.5" stroke="#14162E" strokeWidth="1.5" strokeLinecap="round"/></svg>}
              title="Suporte 24/7 Personalizado"
              description="Tenha um coach assistente que monitora seu desenvolvimento e tira dúvidas a qualquer hora. Sempre usamos seu histórico real para responder sobre treinos, pace, recuperação ou estratégia de prova."
              tag="Core feature"
            />
            <FeatureCard
              icon={<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="3" y="12" width="4" height="7" rx="1" stroke="#14162E" strokeWidth="1.7"/><rect x="9" y="8" width="4" height="11" rx="1" stroke="#14162E" strokeWidth="1.7"/><rect x="15" y="4" width="4" height="15" rx="1" stroke="#14162E" strokeWidth="1.7"/></svg>}
              title="Dashboard de Evolução"
              description="Visualize KMs semanais, pace médio, recordes pessoais e conquistas. Gamificação com badges e RunPoints para manter sua consistência alta."
              tag="Motivação"
            />
            <FeatureCard
              icon={<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><rect x="3" y="5" width="16" height="14" rx="2.5" stroke="#14162E" strokeWidth="1.7"/><path d="M7 3 V7 M15 3 V7 M3 10 H19" stroke="#14162E" strokeWidth="1.5" strokeLinecap="round"/></svg>}
              title="Eventos de Corrida"
              description="Descubra corridas próximas com base na sua localização e interesse, e compatíveis com seu momento atual de treinamento."
              tag="Motivação"
            />
            <FeatureCard
              icon={<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="5.5" cy="11" r="2.5" stroke="#14162E" strokeWidth="1.7"/><circle cx="16.5" cy="6" r="2.5" stroke="#14162E" strokeWidth="1.7"/><circle cx="16.5" cy="16" r="2.5" stroke="#14162E" strokeWidth="1.7"/><path d="M8 11 C10 11 12 6 14 6 M8 11 C10 11 12 16 14 16" stroke="#14162E" strokeWidth="1.5" strokeLinecap="round"/></svg>}
              title="Sincronização Inteligente"
              description="Seus dados alimentam sua evolução sem esforço manual. Importe todo o seu histórico automaticamente — seus treinos chegam direto para a nossa central de treinamento analisar."
              tag="Automático"
            />
          </div>

          <PelotaoCTA
            onClick={handleOpenWaitlist}
            title="Pronto para correr?"
            description="Converse com seu coach no WhatsApp em menos de 2 minutos."
            buttonText="Faça parte do primeiro pelotão"
          />
        </div>
      </section>

      {/* How It Works */}
      <section id="how" className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="mb-10 sm:mb-14">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-5 h-0.5 bg-[#00DB4D] rounded-full" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#14162E]">Como funciona</span>
            </div>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-[#14162E] leading-[1.15] sm:leading-[1.1] mb-3">
              De zero ao seu primeiro treino em 3 passos
            </h2>
            <p className="text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088] max-w-[500px]">
              Simples, rápido e totalmente personalizado para o seu nível atual.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 lg:gap-20 items-center">
            {/* Steps */}
            <div className="flex flex-col">
              {howItWorksSteps.map((step) => (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(step.num)}
                  className="flex w-full gap-5 py-7 border-b border-[rgba(20,22,46,0.08)] last:border-b-0 text-left cursor-pointer hover:opacity-85 transition-opacity"
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-display font-bold text-[13px] transition-all ${
                    activeStep === step.num
                      ? 'bg-[#00DB4D] text-[#14162E] shadow-[0_0_0_4px_rgba(0,219,77,0.15)]'
                      : 'bg-[rgba(20,22,46,0.06)] border-[1.5px] border-[rgba(20,22,46,0.08)] text-[#A8ADBE]'
                  }`}>
                    {step.num}
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-base text-[#14162E] mb-1.5">{step.title}</h3>
                    <p className="text-[13.5px] font-normal leading-relaxed text-[#6B7088]">{step.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Dashboard Visual */}
            <div className="bg-[#14162E] rounded-[16px] sm:rounded-[20px] overflow-hidden shadow-[0_16px_40px_rgba(20,22,46,0.12)] sm:shadow-[0_32px_72px_rgba(20,22,46,0.16)] border border-white/[0.06]">
              {/* Header */}
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-white/[0.06] flex items-center justify-between">
                <span className="font-display font-bold text-[14px] sm:text-[15px] text-white">Semana atual</span>
                <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.1em] uppercase text-white/30">Semana 6 / 12</span>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-3 gap-px bg-white/[0.04] border-b border-white/[0.04]">
                {[
                  { label: 'Distância', value: '42', unit: 'km', change: '↑ +8km' },
                  { label: 'Pace médio', value: '4:58', unit: '/km', change: '↑ 14s' },
                  { label: 'Treinos', value: '4', unit: '/5', change: '1 restante', muted: true }
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-[#14162E] p-3 sm:p-5">
                    <div className="text-[8px] sm:text-[9px] font-bold tracking-[0.2em] uppercase text-white/30 mb-1 sm:mb-1.5">{kpi.label}</div>
                    <div className="font-display font-bold text-[20px] sm:text-[26px] text-white tracking-tight leading-none mb-0.5 sm:mb-1">
                      {kpi.value}
                      <span className="text-[10px] sm:text-[13px] font-light text-white/35 ml-0.5">{kpi.unit}</span>
                    </div>
                    <div className={`text-[9px] sm:text-[10px] font-semibold ${kpi.muted ? 'text-white/30' : 'text-[#00DB4D]'}`}>{kpi.change}</div>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="p-4 sm:p-6">
                <div className="text-[8px] sm:text-[9px] font-bold tracking-[0.18em] uppercase text-white/25 mb-3 sm:mb-3.5">Volume semanal (km)</div>
                <div className="flex gap-1 sm:gap-1.5 items-end h-[60px] sm:h-[72px]">
                  {[
                    { h: 30, label: 'S1' },
                    { h: 45, label: 'S2' },
                    { h: 55, label: 'S3', active: true },
                    { h: 60, label: 'S4', active: true },
                    { h: 72, label: 'S5', active: true },
                    { h: 85, label: 'S6', today: true },
                    { h: 15, label: 'S7', dim: true }
                  ].map((bar) => (
                    <div key={bar.label} className="flex-1 flex flex-col items-center gap-1 sm:gap-1.5">
                      <div
                        className={`w-full rounded-t-sm transition-colors ${
                          bar.today ? 'bg-[rgba(0,219,77,0.4)]' : bar.active ? 'bg-[#00DB4D]' : 'bg-white/[0.08]'
                        } ${bar.dim ? 'opacity-30' : ''}`}
                        style={{ height: `${bar.h}%` }}
                      />
                      <span className={`text-[7px] sm:text-[8px] font-semibold tracking-[0.05em] ${bar.today ? 'text-[rgba(0,219,77,0.6)]' : 'text-white/20'}`}>{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insight */}
              <div className="mx-3 sm:mx-4 mb-3 sm:mb-4 bg-[rgba(0,219,77,0.08)] border border-[rgba(0,219,77,0.18)] rounded-lg sm:rounded-xl p-3 sm:p-4 flex gap-2.5 sm:gap-3 items-start">
                <div className="w-6 sm:w-7 h-6 sm:h-7 rounded-lg bg-[rgba(0,219,77,0.15)] flex items-center justify-center flex-shrink-0">
                  <svg width="12" height="12" viewBox="0 0 14 14" fill="none" className="sm:w-[14px] sm:h-[14px]">
                    <circle cx="7" cy="5" r="2.5" stroke="#00DB4D" strokeWidth="1.5"/>
                    <path d="M2.5 13 C2.5 10 4.5 8.5 7 8.5 C9.5 8.5 11.5 10 11.5 13" stroke="#00DB4D" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <div>
                  <div className="text-[7px] sm:text-[8px] font-bold tracking-[0.2em] uppercase text-[#00DB4D] mb-0.5 sm:mb-1">Seu Coach</div>
                  <p className="text-[9px] sm:text-[10.5px] font-normal leading-relaxed text-white/55">
                    Você está evoluindo muito bem! Semana que vem aumentamos o volume para 48km.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <PelotaoCTA onClick={handleOpenWaitlist} />
        </div>
      </section>

      {/* Integrations */}
      <section id="integrations" className="py-16 sm:py-20 lg:py-24 bg-[#F5F6F7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="mb-10 sm:mb-14">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-5 h-0.5 bg-[#00DB4D] rounded-full" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#14162E]">Integrações</span>
            </div>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-[#14162E] leading-[1.15] sm:leading-[1.1] mb-3">
              Conecte seus dados com a Runmind
            </h2>
            <p className="text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088] max-w-[500px]">
              Sem migrar histórico, sem entrada manual. Seus treinos chegam direto para a nossa central de treinamento.
            </p>
          </div>

          <div className="text-[10px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-[#A8ADBE] mb-4">Fontes de dados</div>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {dataSources.map((source) => (
              <li
                key={source.name}
                className="flex h-[112px] flex-col items-center justify-center gap-3 rounded-2xl border-[1.5px] border-[rgba(20,22,46,0.08)] bg-white px-4 text-center font-display text-[15px] sm:text-[16px] font-bold text-[#14162E]"
              >
                <svg
                  width={'width' in source ? source.width : 32}
                  height={'width' in source ? 30 : 32}
                  viewBox={'viewBox' in source ? source.viewBox : '0 0 24 24'}
                  fill={source.color}
                  aria-hidden="true"
                >
                  <path d={source.path} />
                </svg>
                {source.name}
              </li>
            ))}
          </ul>

          <PelotaoCTA onClick={handleOpenWaitlist} />
        </div>
      </section>

      {/* Pricing */}
      <section id="plans" className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="text-center mb-8 sm:mb-10">
            <div className="flex items-center gap-2 justify-center mb-3 sm:mb-4">
              <div className="w-5 h-0.5 bg-[#00DB4D] rounded-full" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#14162E]">Planos</span>
            </div>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-[#14162E] leading-[1.15] sm:leading-[1.1] mb-3">
              Simples, sem surpresas
            </h2>
            <p className="text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088]">
              Comece grátis. Faça upgrade quando quiser mais.
            </p>
            <p className="mt-2 text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088]">
              RunPoints é seu crédito diário de interações com a IA — cada pergunta ou treino gerado consome RunPoints, que resetam todo dia.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
            <PricingCard
              badge="Grátis"
              name="Primeiro Pelotão"
              price="R$ 0"
              subtitle="Para começar a correr com IA"
              features={[
                { text: '20 RunPoints por dia', included: true },
                { text: '2 anexos por dia', included: true },
                { text: 'Conecte seus dados com a Runmind', included: true },
                { text: 'Modelo inteligente', included: true },
              ]}
              onSelect={handleOpenWaitlist}
            />
            {proPlans.map((plan) => (
              <PricingCard
                key={plan.name}
                badge={plan.badge}
                name={plan.name}
                price={plan.price}
                subtitle={plan.subtitle}
                features={proFeatures}
                featured={plan.featured}
                disabled
              />
            ))}
          </div>

          <PelotaoCTA onClick={handleOpenWaitlist} />
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 lg:py-24 bg-[#14162E]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="mb-10 sm:mb-14">
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <div className="w-5 h-0.5 bg-[#00DB4D] rounded-full" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#00DB4D]">Depoimentos</span>
            </div>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-white leading-[1.15] sm:leading-[1.1]">
              O que os corredores estão dizendo
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-3">
            <TestimonialCard
              text={<>&ldquo;O Runmind mudou completamente como eu treino. Antes eu seguia planilhas genéricas da internet. Agora tenho um coach que <strong className="text-white font-semibold">sabe exatamente o que aconteceu no meu último treino</strong> e ajusta tudo em tempo real.&rdquo;</>}
              name="Marcos Oliveira"
              role="Corredor amador · 42km/semana"
              initial="M"
              gradientFrom="#00DB4D"
              gradientTo="#00B836"
            />
            <TestimonialCard
              text={<>&ldquo;Corri minha primeira meia maratona em 1h54 usando o plano do Runmind. A <strong className="text-white font-semibold">IA ajustava o plano toda semana</strong> com base nos meus dados reais do Strava — nunca tive um coach tão em cima dos detalhes.&rdquo;</>}
              name="Ana Ribeiro"
              role="1ª meia maratona · 1:54:38"
              initial="A"
              gradientFrom="#00DB4D"
              gradientTo="#00B836"
            />
            <TestimonialCard
              text={<>&ldquo;Melhorei meu pace de 10km de 5:40 para <strong className="text-white font-semibold">4:52 em 10 semanas</strong>. A diferença foi o chat com IA — consigo perguntar qualquer coisa sobre meu treino e recebo respostas com base nos meus dados reais.&rdquo;</>}
              name="Rafael Costa"
              role="PR de 10km: 48:34"
              initial="R"
              gradientFrom="#14162E"
              gradientTo="#252952"
            />
          </div>

          <PelotaoCTA onClick={handleOpenWaitlist} dark />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="text-center mb-10 sm:mb-14">
            <div className="flex items-center gap-2 justify-center mb-3 sm:mb-4">
              <div className="w-5 h-0.5 bg-[#00DB4D] rounded-full" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#14162E]">Dúvidas</span>
            </div>
            <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-[#14162E] leading-[1.15] sm:leading-[1.1]">
              Perguntas frequentes
            </h2>
          </div>

          <div className="max-w-[760px] mx-auto flex flex-col gap-3">
            {faqs.map((faq) => (
              <FAQItem key={faq.question} question={faq.question} answer={faq.answer} />
            ))}
          </div>

          <PelotaoCTA onClick={handleOpenWaitlist} />
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-12 sm:py-16 lg:py-24 bg-[#F5F6F7]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="bg-[#14162E] rounded-2xl sm:rounded-3xl px-6 sm:px-10 lg:px-20 py-10 sm:py-14 lg:py-[72px] flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16 relative overflow-hidden text-center lg:text-left">
            {/* Glow */}
            <div className="absolute -right-20 -top-20 w-[300px] sm:w-[400px] h-[300px] sm:h-[400px] rounded-full bg-[radial-gradient(circle,rgba(0,219,77,0.1)_0%,transparent_70%)]" />

            <div className="relative z-10">
              <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#00DB4D] mb-3.5">Comece hoje</div>
              <h2 className="font-display font-bold text-[24px] sm:text-[28px] lg:text-[clamp(28px,3.5vw,40px)] text-white tracking-tight leading-[1.15] mb-3.5">
                Você está a 2 minutos
                <br />
                do seu próximo PR.
              </h2>
              <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-white/45 max-w-[400px] mx-auto lg:mx-0">
                Conecte seus dados com a Runmind, converse com seu Coach e receba seu plano de treino personalizado.
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 flex-shrink-0 relative z-10">
              <button
                type="button"
                onClick={handleOpenWaitlist}
                className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#00DB4D] text-[#14162E] rounded-full text-[14px] sm:text-[15px] font-bold transition-all hover:shadow-[0_4px_24px_rgba(0,219,77,0.4)] hover:-translate-y-0.5 whitespace-nowrap"
              >
                Comece seu treino de elite agora →
              </button>
              <span className="text-[10px] sm:text-[11.5px] text-white/30">Sem cartão de crédito. Cancele quando quiser.</span>
              <LaunchCountdown dark align="center" />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#14162E] border-t border-white/[0.06] pt-12 sm:pt-16 pb-8 sm:pb-10 px-4 sm:px-6 lg:px-12">
        <div className="max-w-[1200px] mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-10 sm:mb-14">
            {/* Brand */}
            <div className="col-span-2 sm:col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2.5 mb-4">
                <RunmindLogo size={28} />
                <span className="font-display font-bold text-[17px] text-white">Runmind</span>
              </Link>
              <p className="text-[12px] sm:text-[13px] font-light leading-relaxed text-white/35 max-w-[260px] mb-6">
                Treinamento de elite acessível para o corredor brasileiro. Dados reais, planos personalizados, resultados de verdade.
              </p>
            </div>

            {/* Produto */}
            <div>
              <h4 className="font-display font-semibold text-[13px] text-white mb-4">Produto</h4>
              <ul className="flex flex-col gap-2.5">
                {[
                  { label: 'Funcionalidades', href: '#features' },
                  { label: 'Como funciona', href: '#how' },
                  { label: 'Integrações', href: '#integrations' },
                  { label: 'Planos e Preços', href: '#plans' },
                  { label: 'Dúvidas', href: '#faq' },
                ].map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="text-[13px] font-light text-white/35 hover:text-white transition-colors">{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Empresa */}
            <div>
              <h4 className="font-display font-semibold text-[13px] text-white mb-4">Empresa</h4>
              <ul className="flex flex-col gap-2.5">
                {['Sobre o Runmind', 'Blog', 'Carreiras', 'Imprensa', 'Contato'].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-[13px] font-light text-white/35 hover:text-white transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Suporte — Privacidade e Termos precisam ter href real para
                a verificação do Google OAuth (homepage requirement: "include a
                link to your privacy policy that is easily accessible"). */}
            <div>
              <h4 className="font-display font-semibold text-[13px] text-white mb-4">Suporte</h4>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link href="/privacy" className="text-[13px] font-light text-white/35 hover:text-white transition-colors">
                    Política de Privacidade
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-[13px] font-light text-white/35 hover:text-white transition-colors">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link href="/data-deletion" className="text-[13px] font-light text-white/35 hover:text-white transition-colors">
                    Exclusão de dados
                  </Link>
                </li>
                <li>
                  <a href="mailto:contato@runmind.com.br" className="text-[13px] font-light text-white/35 hover:text-white transition-colors">
                    Contato
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Legal — CNPJ + location disclosure for Meta WhatsApp Business
              verification cross-check. The CNPJ on the website must match the
              one registered on the WABA Business Portfolio so the Graph reviewer
              can validate brand → operator → registered entity in one hop. */}
          <div className="pt-6 sm:pt-7 border-t border-white/[0.06] mb-4 sm:mb-5">
            <p className="text-[11px] sm:text-xs font-light leading-relaxed text-white/35 max-w-[680px]">
              <span className="font-semibold text-white/55">Runmind</span> — CNPJ{' '}
              <span className="font-semibold text-white/55">65.760.091/0001-09</span>. Recife, Pernambuco, Brasil. Contato:{' '}
              <a href="mailto:contato@runmind.com.br" className="text-white/55 hover:text-white transition-colors underline underline-offset-2">
                contato@runmind.com.br
              </a>
              .
            </p>
          </div>

          {/* Bottom */}
          <div className="pt-4 sm:pt-5 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[11px] sm:text-xs font-light text-white/25 text-center sm:text-left">© 2026 Runmind. Todos os direitos reservados.</span>
            <div className="flex items-center gap-2 flex-wrap justify-center">
              {['Dados via Strava'].map((badge) => (
                <div key={badge} className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full border border-white/10 text-[9px] sm:text-[10px] font-semibold tracking-[0.12em] uppercase text-white/30">
                  {badge}
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
        .animation-delay-2000 {
          animation-delay: -2s;
        }
        @keyframes ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 22s linear infinite;
        }
      `}</style>
    </div>
  )
}
