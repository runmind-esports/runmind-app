// TODO(marcos): Marcos's photo pending (original file); confirm surname to show.
// The head coach card still needs the confirmed CREF number.
// Photos go in public/images/team/ (square JPG, at least 400x400); set `photo` once the file exists.
const TEAM: { name: string; role: string; instagram: string; bio: string; photo?: string }[] = [
  {
    name: 'Marcos',
    role: 'Cofundador · Estratégia e produto',
    instagram: 'runmarcos',
    bio: 'De Olinda para o mundo, hoje em São Paulo. Soma 20 ultramaratonas no currículo, 10 delas com troféu.',
  },
  {
    name: 'Douglas',
    role: 'Cofundador · Tecnologia',
    instagram: 'douglas_0.0.0',
    bio: 'Nordestino, desenvolvedor e capoeirista de Angola. É quem constrói a tecnologia da Runmind.',
    photo: '/images/team/douglas.jpg',
  },
  {
    name: 'Joelso Cordeiro',
    role: 'Head coach · CREF [nº a confirmar]',
    instagram: 'joelso.to2',
    bio: 'Treinador de corrida e ultramaratonista de montanha. Transforma corredores comuns em atletas extraordinários.',
    photo: '/images/team/joelso.jpg',
  },
]

export function AboutSection() {
  return (
    <section id="about" className="scroll-mt-[74px] px-5 pb-16 lg:px-[58px] lg:pb-28">
      <h2 className="mb-11 font-condensed text-[42px] font-bold leading-none lg:text-[68px]">Quem somos</h2>
      <ul className="grid gap-10 md:grid-cols-3">
        {TEAM.map((person) => (
          <li key={person.instagram} className="flex flex-col gap-4 border-t-4 border-navy pt-6">
            {person.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={person.photo}
                alt={`Foto de ${person.name}`}
                width={96}
                height={96}
                className="h-24 w-24 rounded-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-24 w-24 items-center justify-center rounded-full bg-navy font-condensed text-[38px] font-bold text-[#00DB4D]"
              >
                {person.name.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="text-2xl font-semibold leading-tight">{person.name}</h3>
              <p className="mt-1 font-semibold text-[#4A4D63]">{person.role}</p>
            </div>
            <p className="text-[#4A4D63]">{person.bio}</p>
            <a
              href={`https://www.instagram.com/${person.instagram}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto self-start font-semibold text-navy underline decoration-[#00DB4D] decoration-2 underline-offset-4"
            >
              @{person.instagram}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
