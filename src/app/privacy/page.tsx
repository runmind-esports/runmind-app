'use client'

import Link from 'next/link'

/**
 * Privacy Policy page exposed publicly. Meta App Review fetches this URL
 * during evaluation; LGPD requires it to be available to any data subject
 * who interacts with the service. Content is intentionally specific —
 * generic "we collect data for various purposes" copy gets the URL flagged
 * as non-compliant both by Meta and by any future ANPD inspection.
 *
 * Update procedure: bump the "Última atualização" line, document the
 * change in a short note at the bottom under a "Histórico" heading if the
 * change is material (e.g. new processor, new data category, new purpose).
 */
export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-[#14162E]">
      <div className="max-w-3xl mx-auto px-6 py-12 sm:py-16">
        <Link href="/" className="inline-flex items-center gap-2 text-[#6B7088] hover:text-[#14162E] mb-8 text-sm">
          <span aria-hidden>←</span> Voltar
        </Link>

        <h1 className="font-display font-bold text-3xl sm:text-4xl mb-3">Política de Privacidade</h1>
        <p className="text-[#6B7088] text-sm mb-10">Última atualização: 1º de janeiro de 2027</p>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">1. Quem somos</h2>
          <p className="text-[#3F4356] leading-relaxed">
            O Runmind é um coach virtual de corrida operado por <strong>CNPJ 68.235.622/0001-32</strong>,
            localizado em São Paulo/SP, Brasil. Para fins da LGPD (Lei 13.709/2018), somos o{' '}
            <strong>controlador</strong> dos dados pessoais coletados ao longo do uso do serviço.
            Dúvidas ou solicitações relacionadas a esta política devem ser direcionadas a{' '}
            <a href="mailto:atendimento@runmind.com.br" className="text-[#14162E] font-medium underline underline-offset-2">
              atendimento@runmind.com.br
            </a>
            .
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">2. Dados que coletamos</h2>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            Coletamos somente o necessário para que o coach funcione. Em resumo:
          </p>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>
              <strong>Identificação:</strong> nome, e-mail e foto de perfil fornecidos pela sua conta Google
              (login no Android e no site) ou pela sua conta Apple (login no iPhone).
            </li>
            <li>
              <strong>Dados de treino do Strava e da Garmin:</strong> atividades, ritmo, frequência
              cardíaca, rotas, quilometragem e estatísticas agregadas, obtidos via OAuth depois do seu
              consentimento.
            </li>
            <li>
              <strong>Treinos do Apple Health (iPhone) e do Health Connect (Android):</strong> seus treinos de
              corrida (na rua ou na esteira), com início, fim, duração e distância, lidos no seu celular depois
              que você autoriza (ver seção 6).
            </li>
            <li>
              <strong>Dados de saúde do Google Health:</strong> passos, sono, frequência cardíaca de
              repouso, HRV, peso e demais métricas que você autorize ao conectar a integração.
            </li>
            <li>
              <strong>Conversas com o coach via WhatsApp:</strong> mensagens enviadas e recebidas, número
              de telefone, identificador da conta WhatsApp Business.
            </li>
            <li>
              <strong>Dados de uso:</strong> data e hora das interações, planos de treino gerados, saldo
              de RunPoints, métricas técnicas de performance e logs de erro.
            </li>
            <li>
              <strong>Dados de pagamento:</strong> processados pela Stripe; armazenamos o customer_id e o
              status da assinatura, mas não o número do cartão.
            </li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">3. Por que coletamos (finalidade e base legal)</h2>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li><strong>Execução do contrato</strong> (LGPD art. 7º, V) — para autenticar você, gerar planos de treino personalizados, responder mensagens no WhatsApp e cobrar a assinatura.</li>
            <li><strong>Consentimento</strong> (LGPD art. 7º, I) — para acessar Strava, Google Health, Apple Health e Health Connect, sempre revogável a qualquer momento dentro de cada plataforma ou nas configurações do seu celular.</li>
            <li><strong>Legítimo interesse</strong> (LGPD art. 7º, IX) — para detectar fraude, melhorar a qualidade das respostas da IA e calcular métricas agregadas de uso.</li>
            <li><strong>Obrigação legal</strong> (LGPD art. 7º, II) — registros fiscais de pagamento mantidos pelo prazo da legislação tributária aplicável.</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">4. Com quem compartilhamos</h2>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            Não vendemos seus dados. Compartilhamos somente com os processadores essenciais para o serviço
            funcionar, todos sob contrato de proteção de dados:
          </p>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li><strong>Google LLC</strong> (EUA) — autenticação Google, Cloud Run (hospedagem), Secret Manager, Cloud Logging.</li>
            <li><strong>Neon Inc.</strong> (EUA) — banco de dados PostgreSQL gerenciado.</li>
            <li><strong>DeepSeek</strong> (China) ou <strong>OpenAI, LLC</strong> (EUA) — inferência de IA usada para gerar as respostas do coach. As mensagens enviadas no WhatsApp, assim como dados de atividade do Strava e da Garmin (ritmo, frequência cardíaca, quilometragem) e os treinos do Apple Health e do Health Connect (seção 6), são transmitidos ao provedor de IA configurado no momento da resposta, como contexto para gerar planos e recomendações. Não usamos seus dados para treinar, avaliar ou aprimorar modelos de IA: ambos os contratos vigentes incluem opt-out de uso para treinamento.</li>
            <li><strong>Meta Platforms, Inc.</strong> (EUA) — entrega de mensagens via WhatsApp Business Cloud API.</li>
            <li><strong>Stripe, Inc.</strong> (EUA) — processamento de pagamentos.</li>
            <li><strong>Strava, Inc.</strong> (EUA), <strong>Garmin Ltd.</strong> (Suíça/EUA) e <strong>Google Health</strong> (EUA) — somente quando você ativa a integração; a transferência é bidirecional e regida pelos termos de cada provedor.</li>
          </ul>
          <p className="text-[#3F4356] leading-relaxed mt-3">
            Transferências internacionais (EUA / China) ocorrem com base nas cláusulas-padrão previstas em
            LGPD art. 33.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">5. Uso de dados das APIs do Google</h2>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            Esta seção descreve, em conformidade com a{' '}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#14162E] font-medium underline underline-offset-2"
            >
              Google API Services User Data Policy
            </a>
            , como o Runmind acessa e usa dados que você autoriza via OAuth do Google.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Escopos solicitados</h3>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>
              <strong>Identidade (Sign-In):</strong> <code className="text-[13px] bg-[#F5F6F7] px-1 py-0.5 rounded">openid</code>,{' '}
              <code className="text-[13px] bg-[#F5F6F7] px-1 py-0.5 rounded">email</code>,{' '}
              <code className="text-[13px] bg-[#F5F6F7] px-1 py-0.5 rounded">profile</code> — para criar e autenticar sua conta no Runmind.
            </li>
            <li>
              <strong>Google Health</strong> (somente se você conectar a integração pelo site): leitura de atividades, frequência cardíaca,
              sono, peso e métricas correlatas. Os escopos exatos são apresentados na tela de consentimento do Google no momento da conexão e
              podem ser revogados a qualquer momento em{' '}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#14162E] font-medium underline underline-offset-2"
              >
                myaccount.google.com/permissions
              </a>
              .
            </li>
          </ul>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Como usamos esses dados</h3>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            Dados recebidos das APIs do Google são usados <strong>exclusivamente</strong> para fornecer e melhorar as funcionalidades do
            Runmind solicitadas por você — gerar planos de treino personalizados, calcular cargas, sugerir pace e responder perguntas
            sobre seu condicionamento.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">O que não fazemos com dados do Google</h3>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>Não vendemos dados obtidos das APIs do Google a terceiros.</li>
            <li>Não usamos dados das APIs do Google para publicidade, retargeting, data brokers ou avaliação de crédito.</li>
            <li>
              Não enviamos dados das APIs do Google (em particular do Google Health) para os provedores de IA que geram
              as respostas do coach (OpenAI / DeepSeek). Apenas métricas derivadas (ex: pace alvo, faixa de FC) entram no prompt — nunca
              o registro bruto do Google.
            </li>
            <li>Nenhum dado das APIs do Google é usado para treinar modelos de IA, nossos ou de terceiros.</li>
          </ul>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Limited Use</h3>
          <p className="text-[#3F4356] leading-relaxed">
            O uso e a transferência de qualquer informação recebida das APIs do Google por parte do Runmind para qualquer outro app
            estará em conformidade com a Google API Services User Data Policy, incluindo os requisitos de Limited Use.
          </p>
          <p className="text-[#3F4356] leading-relaxed mt-2 text-[14px] italic">
            Versão em inglês (requerida pelo Google para revisão): &ldquo;Runmind&apos;s use and transfer of information received from
            Google APIs to any other app will adhere to{' '}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#14162E] font-medium underline underline-offset-2"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements.&rdquo;
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">6. Dados do Apple Health e do Health Connect</h2>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            No app do Runmind, as suas corridas vêm do armazenamento de saúde do próprio celular: o{' '}
            <strong>Apple Health</strong> (Saúde) no iPhone e o <strong>Health Connect</strong> no Android.
            A leitura acontece no aparelho, só com o app aberto, e só depois que você autoriza na tela de
            permissões do sistema, que aparece logo depois do login.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">O que lemos</h3>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>
              <strong>Treinos (exercícios):</strong> apenas os de corrida, na rua ou na esteira, com início,
              fim e duração.
            </li>
            <li>
              <strong>Distância</strong> desses treinos.
            </li>
          </ul>
          <p className="text-[#3F4356] leading-relaxed mt-3">
            Não lemos nenhum outro tipo de dado de saúde, não lemos em segundo plano e nunca gravamos nada
            no Apple Health ou no Health Connect.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Como usamos esses dados</h3>
          <p className="text-[#3F4356] leading-relaxed">
            Os treinos lidos são enviados aos servidores do Runmind (seção 4) e usados para acompanhar o
            cumprimento do seu plano, calcular sua carga e volume de treino e personalizar as orientações
            do coach. Como os dados da Garmin e do Strava, eles <strong>são enviados</strong> ao provedor de
            IA configurado (OpenAI ou DeepSeek, seção 4) como contexto para o coach gerar respostas e planos.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">O que não fazemos com esses dados</h3>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>Não vendemos esses dados nem os compartilhamos com terceiros além dos processadores da seção 4.</li>
            <li>Não os usamos para publicidade, retargeting, data brokers ou avaliação de crédito.</li>
            <li>Não os usamos para treinar, avaliar ou aprimorar modelos de IA, nossos ou de terceiros.</li>
          </ul>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Como revogar</h3>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>
              <strong>iPhone:</strong> Ajustes &gt; Saúde &gt; Acesso a Dados e Dispositivos &gt; Runmind.
            </li>
            <li>
              <strong>Android:</strong> Configurações &gt; Health Connect &gt; Permissões de apps &gt; Runmind
              (em algumas versões, o app Health Connect &gt; Permissões de apps).
            </li>
          </ul>
          <p className="text-[#3F4356] leading-relaxed mt-3">
            Revogar a permissão interrompe imediatamente a leitura de novos treinos. Os treinos já enviados
            continuam na sua conta até você pedir a exclusão (seção 9 e{' '}
            <Link href="/data-deletion" className="text-[#14162E] font-medium underline underline-offset-2">/data-deletion</Link>
            ).
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">7. Uso de dados das APIs da Garmin</h2>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            Esta seção descreve como o Runmind acessa e usa dados da sua conta Garmin Connect, em
            conformidade com os requisitos de transparência do Garmin Connect Developer Program.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Escopo solicitado</h3>
          <p className="text-[#3F4356] leading-relaxed">
            Usamos a <strong>Activity API</strong> da Garmin: atividades de corrida, distância, ritmo,
            frequência cardíaca, rotas e duração. O acesso só é criado depois que você conecta a
            integração em Configurações, autoriza explicitamente na tela de consentimento da própria
            Garmin, e pode ser revogado a qualquer momento — desconectando a integração em Configurações
            &gt; Integrações no Runmind, ou revogando o acesso diretamente na sua conta Garmin Connect.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Como usamos esses dados</h3>
          <p className="text-[#3F4356] leading-relaxed">
            Dados recebidos da Garmin são usados para gerar planos de treino personalizados, calcular
            cargas e ritmo-alvo, e acompanhar seu cumprimento do plano atribuído — sempre a pedido seu,
            dentro da interface de chat do coach.
          </p>

          <h3 className="font-display font-semibold text-base mt-5 mb-2">Transparência sobre uso de IA</h3>
          <p className="text-[#3F4356] leading-relaxed mb-2">
            Diferente do tratamento dado aos dados do Google Health (seção 5), dados de atividade da
            Garmin <strong>são enviados</strong> ao provedor de IA configurado (OpenAI ou DeepSeek, seção
            4) como contexto para o coach gerar respostas e planos personalizados.
          </p>
          <ul className="list-disc list-inside text-[#3F4356] space-y-2 leading-relaxed">
            <li>Dados da Garmin nunca são usados para treinar, avaliar ou aprimorar modelos de IA — nossos ou de terceiros.</li>
            <li>Não vendemos dados da Garmin a terceiros, nem os usamos para publicidade, retargeting ou avaliação de crédito.</li>
            <li>
              Seu consentimento para esse processamento é obtido no momento em que você conecta a
              integração Garmin, e pode ser retirado a qualquer momento desconectando-a — o que interrompe
              imediatamente o envio de novos dados da Garmin a qualquer provedor de IA.
            </li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">8. Retenção</h2>
          <p className="text-[#3F4356] leading-relaxed">
            Mantemos seus dados enquanto sua conta está ativa. Após a solicitação de exclusão (ver{' '}
            <Link href="/data-deletion" className="text-[#14162E] font-medium underline underline-offset-2">/data-deletion</Link>
            ), removemos tudo em até 30 dias corridos. Registros fiscais de pagamento são retidos por 5
            anos (legislação tributária brasileira); logs técnicos de segurança por 90 dias.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">9. Seus direitos (LGPD)</h2>
          <p className="text-[#3F4356] leading-relaxed mb-3">
            A qualquer momento você pode pedir, sem custo:
          </p>
          <ul className="list-disc list-inside text-[#3F4356] space-y-1.5 leading-relaxed">
            <li>Confirmação da existência de tratamento;</li>
            <li>Acesso aos dados que mantemos sobre você;</li>
            <li>Correção de dados incompletos ou desatualizados;</li>
            <li>Anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos;</li>
            <li>Portabilidade dos dados a outro fornecedor;</li>
            <li>Eliminação dos dados tratados com base em consentimento;</li>
            <li>Informação sobre com quem compartilhamos seus dados;</li>
            <li>Revogação do consentimento.</li>
          </ul>
          <p className="text-[#3F4356] leading-relaxed mt-3">
            Para exercer qualquer um desses direitos, escreva para{' '}
            <a href="mailto:atendimento@runmind.com.br" className="text-[#14162E] font-medium underline underline-offset-2">atendimento@runmind.com.br</a>{' '}
            a partir do e-mail cadastrado.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">10. Cookies e armazenamento local</h2>
          <p className="text-[#3F4356] leading-relaxed">
            Usamos apenas armazenamento local estritamente necessário (token JWT de sessão, preferências de
            interface). Não usamos cookies de rastreamento publicitário nem ferramentas de analytics
            que identifiquem o usuário individualmente.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">11. Segurança</h2>
          <p className="text-[#3F4356] leading-relaxed">
            Tráfego sempre em HTTPS. Tokens armazenados criptografados. Acesso aos sistemas restrito por
            JWT + chaves de serviço. Em caso de incidente de segurança que afete seus dados, comunicaremos
            você e a ANPD no prazo razoável previsto em lei.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="font-display font-semibold text-xl mb-3">12. Alterações nesta política</h2>
          <p className="text-[#3F4356] leading-relaxed">
            Quando houver mudança material (novo processador, nova categoria de dado, nova finalidade),
            atualizamos a data acima e, se for o caso, comunicamos você por e-mail antes da vigência.
          </p>
          <h3 className="font-display font-semibold text-base mt-5 mb-2">Histórico</h3>
          <ul className="list-disc list-inside text-[#3F4356] space-y-1.5 leading-relaxed">
            <li>
              <strong>21/12/2026:</strong> adicionada a integração com Garmin Connect (nova categoria de
              dado e novo processador) — seção 2 atualizada, seção 4 esclarece que dados de atividade do
              Strava e da Garmin são enviados ao provedor de IA, e nova seção 6 detalha o uso de dados da
              API da Garmin, incluindo a declaração de transparência sobre uso de IA.
            </li>
            <li>
              <strong>26/12/2026:</strong> corrigidos o CNPJ e a cidade da empresa responsável pelo
              Runmind — seção 1.
            </li>
            <li>
              <strong>27/12/2026:</strong> o e-mail de contato passa a ser atendimento@runmind.com.br —
              seções 1 e 8.
            </li>
            <li>
              <strong>01/01/2027:</strong> login com Apple no iPhone e com Google no Android; nova seção 6
              sobre os treinos do Apple Health e do Health Connect (o que é lido, uso pelo coach e pela IA,
              como revogar) — seções 2, 3 e 4 atualizadas; seções seguintes renumeradas (7 a 12).
            </li>
          </ul>
        </section>

        <div className="mt-12 pt-6 border-t border-[rgba(20,22,46,0.1)] flex flex-wrap items-center gap-4 text-xs text-[#A8ADBE]">
          <Link href="/terms" className="hover:text-[#14162E]">Termos de Uso</Link>
          <span>·</span>
          <Link href="/data-deletion" className="hover:text-[#14162E]">Exclusão de Dados</Link>
          <span>·</span>
          <Link href="/" className="hover:text-[#14162E]">Início</Link>
        </div>
      </div>
    </div>
  )
}
