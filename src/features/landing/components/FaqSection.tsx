import Link from 'next/link'

interface FaqSectionProps {
  isFull: boolean
}

const FREE_START_QUESTION = 'Posso começar de graça?'
const FREE_START_ANSWER_WHEN_FULL =
  'As 100 vagas grátis do Primeiro Pelotão já foram preenchidas. Você pode entrar na lista de espera, e avisamos quando abrirem novas vagas ou as assinaturas dos planos Iniciante, Amador e Elite.'

const FAQS: { question: string; answer: React.ReactNode }[] = [
  {
    question: 'Meu treino é gerado por IA?',
    answer:
      'Não só por IA. Seu treino segue o Método Runmind, criado pelo nosso head coach, treinador com registro no CREF. A IA analisa seus dados e sua evolução, e o head coach refina e aprova os treinos do seu perfil antes de serem publicados.',
  },
  {
    question: 'Qual é o papel do head coach e o da IA?',
    answer:
      'O head coach define o método, calibra e aprova os treinos. A IA acompanha seus dados no dia a dia e mostra quando é hora de ajustar o plano, para ele evoluir com você.',
  },
  {
    question: 'Funciona para quem está começando?',
    answer:
      'Sim. O método parte do seu nível atual, seja nos primeiros quilômetros ou na busca por um recorde na maratona, e evolui com você. E qualquer nível cabe em qualquer plano: ele define quanto acompanhamento você tem, não a intensidade do treino.',
  },
  {
    question: FREE_START_QUESTION,
    answer:
      'Sim, no Primeiro Pelotão. Quem entra com o cupom tem 30 dias grátis, sem cartão e sem assinar nada. São 100 vagas, e as inscrições ficam abertas até completar. As assinaturas dos planos Iniciante, Amador e Elite abrem em breve.',
  },
  {
    question: 'O que são RunPoints?',
    answer:
      'RunPoints são créditos diários de conversa com o treinador no WhatsApp. Cada mensagem consome RunPoints, e o saldo volta inteiro todo dia — não acumula nem expira. São 20 por dia no Iniciante, 100 no Amador e 300 no Elite. O suporte por áudio chega ao Amador e ao Elite na abertura das assinaturas e usa o mesmo saldo.',
  },
  {
    question: 'Meus dados ficam seguros?',
    answer: (
      <>
        Não vendemos seus dados nem usamos para publicidade. Compartilhamos apenas com os serviços essenciais para a
        Runmind funcionar. A lista completa está na{' '}
        <Link href="/privacy" className="font-semibold text-navy underline">
          política de privacidade
        </Link>
        .
      </>
    ),
  },
  {
    question: 'Como entro em contato?',
    answer: (
      <>
        Pelo próprio WhatsApp ou em{' '}
        <a href="mailto:atendimento@runmind.com.br" className="font-semibold text-navy underline">
          atendimento@runmind.com.br
        </a>
        .
      </>
    ),
  },
]

export function FaqSection({ isFull }: FaqSectionProps) {
  return (
    <section id="faq" className="flex scroll-mt-[74px] flex-col gap-10 px-5 py-16 lg:flex-row lg:gap-[72px] lg:px-[58px] lg:py-28">
      <h2 className="font-condensed text-[42px] font-bold leading-none lg:w-1/3 lg:text-[68px]">Antes de largar</h2>
      <div className="flex-1 border-b-2 border-navy">
        {FAQS.map((faq, i) => (
          <details key={faq.question} open={i === 0} className="group border-t-2 border-navy">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[22px] font-semibold leading-snug focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-navy [&::-webkit-details-marker]:hidden">
              {faq.question}
              <span aria-hidden="true" className="text-2xl font-normal group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="pb-5 text-[#4A4D63]">{isFull && faq.question === FREE_START_QUESTION ? FREE_START_ANSWER_WHEN_FULL : faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
