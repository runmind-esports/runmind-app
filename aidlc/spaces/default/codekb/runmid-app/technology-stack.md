# Stack Tecnológica — runmid-app

## Linguagens
- TypeScript 5.x (strict, target ES2022, `moduleResolution: bundler`, alias `@/*` → `src/*`) — todo o código em `src/`.
- JavaScript — `next.config.js`, `postcss.config.js`, `public/sw.js`.
- CSS — Tailwind + `src/app/globals.css` (variáveis de tema) + um CSS module (`AhaMomentScreen.module.css`).
- Bash — `scripts/deploy.sh`.

## Runtime e build
- Node.js 20 (`node:20-alpine` no Dockerfile e no CI), npm com `package-lock.json`.
- Next.js 14.2.21 (App Router, SWC), `output: 'standalone'`, `images.unoptimized: true`, headers `Cache-Control: no-store` nas rotas autenticadas.
- Docker multi-stage, usuário não-root `nextjs`, porta 8080.

## Frameworks e bibliotecas (versões do `package.json`)

| Biblioteca | Versão | Papel |
|---|---|---|
| next | 14.2.21 | framework |
| react / react-dom | ^18 | UI |
| axios | ^1.13.6 | HTTP |
| @tanstack/react-query | ^5.90.21 | estado de servidor |
| react-hook-form | ^7.71.2 | formulários |
| @hookform/resolvers | ^5.2.2 | integração com zod |
| zod | ^4.3.6 | validação (lista de espera) |
| tailwindcss | ^3.4.1 | estilos (`darkMode: 'class'`) |
| postcss / autoprefixer | ^8 / ^10.4.27 | CSS |
| @radix-ui/react-avatar, -scroll-area, -slot | ^1.0.x | primitivos |
| class-variance-authority, clsx, tailwind-merge | ^0.7.0, ^2.1.0, ^2.2.0 | variantes/classes |
| lucide-react | ^0.312.0 | ícones |
| qrcode.react | ^4.2.0 | QR do WhatsApp |
| @fontsource/barlow, barlow-condensed | ^5.3.1 | fontes da landing |
| eslint + eslint-config-next | ^8 / 14.2.21 | lint |

## Identidade visual (referência para o Flutter)
- Fontes (`tailwind.config.ts`): `sans` Manrope, `body` Inter, `display` Poppins, `landing` Barlow.
- Cores por variáveis CSS (`--background`, `--foreground`, `--accent`, `--border`…); verde de destaque `#00DB4D` e azul-escuro `#14162E` aparecem na tela de login.
- Tema claro/escuro por classe `dark`; preferência em `runmind-theme`, senão a do sistema.
- shadcn configurado (`components.json`, estilo `default`, cor base `neutral`), sem componentes shadcn instalados além dos primitivos locais.

## Plataforma de execução
- Google Cloud Run, serviço `runmind-app`, `us-central1`, projeto `runmind-483617`.
- Registro de imagens: GCR (`gcr.io/runmind-483617/runmind-app`, CI) e Artifact Registry (`cloud-run-source-deploy`, Cloud Build).
- Mobile: PWA (manifest + service worker). **Sem Capacitor, sem projetos Android/iOS neste repo.**

## Testes
Nenhum framework nem arquivo de teste (detalhes em `code-quality-assessment.md`).
