import Link from 'next/link'

const FAQS: { question: string; answer: React.ReactNode }[] = [
  {
    question: 'Meu treino é gerado por IA?',
    answer:
      'O plano é criado e aprovado por um treinador com registro no CREF. A IA adapta o dia a dia com os seus dados e responde às suas dúvidas.',
  },
  {
    question: 'Funciona para quem está começando?',
    answer:
      'Sim. O plano parte do seu nível atual, seja nos primeiros quilômetros ou buscando recorde na maratona.',
  },
  {
    question: 'Posso usar sem pagar?',
    answer:
      'Sim. O plano gratuito tem plano de treino e conversa no WhatsApp, com limite diário de RunPoints.',
  },
  {
    question: 'O que são RunPoints?',
    answer:
      'RunPoints são seu crédito diário de conversa com o treinador no WhatsApp. Cada mensagem e cada anexo (foto, áudio, print) consomem RunPoints, e o saldo volta inteiro todo dia — não acumula nem expira. No plano gratuito você tem 20 RunPoints e 2 anexos por dia; os planos Pro têm limites maiores.',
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
        <a href="mailto:contato@runmind.com.br" className="font-semibold text-navy underline">
          contato@runmind.com.br
        </a>
        .
      </>
    ),
  },
]

export function FaqSection() {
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
            <p className="pb-5 text-[#4A4D63]">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
