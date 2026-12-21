import { HOW_IT_WORKS_STEPS } from '../content'

export function HowItWorksSection() {
  return (
    <section id="how" className="scroll-mt-[74px] px-5 pb-16 lg:px-[58px] lg:pb-[120px]">
      <h2 className="mb-11 font-condensed text-[42px] font-bold leading-none lg:text-[68px]">
        Do relógio ao treino em 2 minutos
      </h2>
      <ol className="grid gap-10 md:grid-cols-3">
        {HOW_IT_WORKS_STEPS.map((step, i) => (
          <li key={step.title} className="border-t-4 border-navy pt-4">
            <h3 className="mb-2 text-2xl font-semibold leading-tight">
              {i + 1}. {step.title}
            </h3>
            <p className="text-[#4A4D63]">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
