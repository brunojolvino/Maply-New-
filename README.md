### Maply App (React Native + Expo + Supabase)

Aplicativo mobile com arquitetura Expo Router e integração completa com Supabase para autenticação, perfis, busca de prestadores, agendamentos, chat em tempo real, orçamentos e avaliações.

#### Requisitos
- Node 20+
- Yarn 4 (ou npm)
- Projeto Supabase criado

#### 1) Configuração de ambiente
Crie um `.env` na raiz baseado em `.env.example`:

```bash
cp .env.example .env
```

Preencha:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
EXPO_PUBLIC_APP_SCHEME=abacusai1778695289
```

#### 2) Criar schema no Supabase
No SQL Editor do Supabase, execute o conteúdo de:

- `supabase_schema.sql`

Esse script cria:
- Tabelas core (`profiles`, `provider_profiles`, `services`, `appointments`, `messages`, `quote_requests`, `reviews`, `notifications`, `categories`)
- RLS para segurança por usuário/papel
- Triggers de `updated_at`
- Índices de performance
- Buckets de Storage (`avatars`, `portfolios`, `documents`)

#### 3) Instalar dependências
Com Yarn:

```bash
yarn install
```

Ou com npm:

```bash
npm install
```

#### 4) Rodar o app
```bash
yarn start
```

#### 5) Fluxo de autenticação
- Login: `app/auth/login.tsx`
- Cadastro cliente: `app/auth/cadastro.tsx`
- Cadastro prestador: `app/auth/cadastro-prestador.tsx`
- Recuperação: `app/auth/forgot-password.tsx`

Contexto central:
- `contexts/AuthContext.tsx`

Cliente Supabase:
- `lib/supabase.ts`

#### 6) Camada de serviços
- `services/profileService.ts`
- `services/providerService.ts`
- `services/searchService.ts`
- `services/appointmentService.ts`
- `services/chatService.ts`
- `services/quoteService.ts`
- `services/reviewService.ts`

#### Observações de produção
- Configure domínios de redirect no Supabase Auth para recuperação de senha.
- Revise políticas RLS em ambiente de staging antes de produção.
- Para push notifications, integrar `expo-notifications` com tabela `notifications`.
- Para anexos no chat, usar bucket `documents` com signed URLs.
