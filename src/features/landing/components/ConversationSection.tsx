const MESSAGES = [
  { isUser: true, text: 'Hoje só tenho 30 min, o que faço?' },
  { isUser: false, text: 'Dá tempo. 10 min leves, 4 tiros de 2 min com 1 min de trote entre eles, e o resto soltando.' },
  { isUser: true, text: 'E o longão de domingo?' },
  { isUser: false, text: 'Mantém. Sua recuperação está normal, então seguimos com o plano da semana.' },
]

export function ConversationSection() {
  return (
    <section className="flex flex-col gap-12 px-5 pb-16 lg:flex-row lg:items-center lg:gap-[72px] lg:px-[58px] lg:pb-[120px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/landing/city-runner.webp"
        alt="Corredora passando em velocidade diante de uma fonte na cidade"
        width={890}
        height={1338}
        loading="lazy"
        className="aspect-[5/6] w-full max-w-[600px] object-cover object-[60%_70%] lg:w-1/2"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-7">
        <h2 className="font-condensed text-[42px] font-bold leading-[0.98] lg:text-[68px]">
          Pergunte como perguntaria na pista
        </h2>
        <ul className="flex max-w-[560px] flex-col gap-3 text-[19px]" aria-label="Exemplo de conversa no WhatsApp">
          {MESSAGES.map((message) => (
            <li
              key={message.text}
              className={`max-w-[88%] rounded-[18px] px-[18px] py-3.5 ${
                message.isUser ? 'self-end rounded-br-[4px] bg-[#D5F5DD]' : 'self-start rounded-bl-[4px] bg-[#EEEFF2]'
              }`}
            >
              {message.text}
            </li>
          ))}
        </ul>
        <p className="max-w-[520px] text-[#4A4D63]">
          Quem responde na hora é o assistente da Runmind, uma IA que segue o plano do treinador e consulta seu histórico,
          pace e frequência cardíaca.
        </p>
      </div>
    </section>
  )
}
