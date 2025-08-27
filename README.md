# EasyAgenda - Sistema de Agendamento de Salas

Sistema completo para agendamento e gerenciamento de salas de reunião, desenvolvido com Next.js 15, Turso Database e NextAuth.js.

## 🚀 Características Principais

- **Next.js 15** com App Router e JSX (sem TypeScript)
- **Turso Database** (SQLite/libSQL) com Drizzle ORM
- **NextAuth.js** para autenticação (credenciais + Google OAuth)
- **Tailwind CSS** + **shadcn/ui** para interface moderna
- **Arquitetura em camadas** (domínio, serviços, repositórios, controllers)
- **APIs REST** com validação Zod, paginação e rate limiting
- **Testes automatizados** (Jest + Testing Library + Playwright)
- **Segurança avançada** (CSRF, headers, sanitização)
- **Observabilidade** (logs estruturados, métricas, health checks)
- **Deploy na Vercel** com CI/CD

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Conta no [Turso](https://turso.tech)
- Conta no [Vercel](https://vercel.com) (para deploy)

## 🛠️ Setup Local

### 1. Clone e Instale Dependências

```bash
git clone <repository-url>
cd easyagenda-production
npm install
```

### 2. Configure o Banco Turso

Instale o Turso CLI:

```bash
# macOS
brew install tursodatabase/tap/turso

# Linux/WSL
curl -sSfL https://get.tur.so/install.sh | bash

# Windows
winget install --id ChiselStrike.Turso
```

Crie e configure o banco:

```bash
# Login no Turso
turso auth login

# Crie um banco
turso db create easyagenda

# Obtenha a URL do banco
turso db show easyagenda

# Crie um token de autenticação
turso db tokens create easyagenda
```

### 3. Configure Variáveis de Ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env.local
```

Edite `.env.local` com suas configurações:

```env
# Database
TURSO_DATABASE_URL=libsql://your-database-url.turso.io
TURSO_AUTH_TOKEN=your-auth-token

# NextAuth
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (opcional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Logs e Monitoramento
LOG_LEVEL=info
LOG_WEBHOOK_URL=your-webhook-url (opcional)

# Rate Limiting
RATE_LIMIT_ENABLED=true
```

### 4. Configure o Banco de Dados

Execute as migrations e seeds:

```bash
# Gerar e aplicar migrations
npm run db:generate
npm run db:migrate

# Popular com dados de exemplo
npm run db:seed
```

### 5. Execute o Projeto

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build
npm run start
```

Acesse: http://localhost:3000

## 🔐 Credenciais de Teste

O sistema vem com usuários pré-configurados para teste:

### Administrador
- **Email:** admin@easyagenda.com
- **Senha:** 123456
- **Permissões:** Acesso total ao sistema

### Usuário Regular
- **Email:** joao@empresa.com
- **Senha:** 123456
- **Permissões:** Agendamento e visualização

### Manutenção
- **Email:** manutencao@empresa.com
- **Senha:** 123456
- **Permissões:** Gestão de problemas e agendamentos

## 📁 Estrutura do Projeto

```
src/
├── app/                    # App Router (Next.js 15)
│   ├── api/               # API Routes
│   ├── auth/              # Páginas de autenticação
│   ├── dashboard/         # Dashboard principal
│   └── globals.css        # Estilos globais
├── components/            # Componentes React
│   └── ui/               # Componentes shadcn/ui
├── db/                   # Configuração do banco
│   ├── index.js          # Conexão Turso
│   └── schema.js         # Schema Drizzle
├── domain/               # Entidades de domínio
│   └── entities/         # User, Booking, etc.
├── hooks/                # React Hooks customizados
├── lib/                  # Utilitários e configurações
│   ├── auth.js           # NextAuth config
│   ├── logger.js         # Sistema de logs
│   ├── monitoring.js     # Métricas e health checks
│   ├── utils.js          # Funções utilitárias
│   └── validations.js    # Schemas Zod
├── middleware/           # Middlewares
│   ├── rate-limit.js     # Rate limiting
│   └── security.js       # Segurança
├── repositories/         # Camada de dados
├── services/            # Lógica de negócio
└── types/               # Tipos JSDoc
```

## 🧪 Testes

### Testes Unitários (Jest + Testing Library)

```bash
# Executar todos os testes
npm test

# Executar com coverage
npm run test:coverage

# Executar em modo watch
npm run test:watch
```

### Testes E2E (Playwright)

```bash
# Instalar browsers
npx playwright install

# Executar testes E2E
npm run test:e2e

# Executar com UI
npm run test:e2e:ui

# Executar apenas no Chrome
npm run test:e2e -- --project=chromium
```

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia servidor de desenvolvimento
npm run build           # Build para produção
npm run start           # Inicia servidor de produção
npm run lint            # Executa ESLint
npm run lint:fix        # Corrige problemas do ESLint

# Banco de Dados
npm run db:generate     # Gera migrations
npm run db:migrate      # Aplica migrations
npm run db:push         # Push schema para o banco
npm run db:seed         # Popula banco com dados de exemplo
npm run db:studio       # Abre Drizzle Studio

# Testes
npm test               # Testes unitários
npm run test:coverage  # Testes com coverage
npm run test:e2e       # Testes E2E
npm run test:e2e:ui    # Testes E2E com UI

# Qualidade de Código
npm run format         # Formata código com Prettier
npm run type-check     # Verifica tipos JSDoc
```


## 🚀 Deploy na Vercel

### 1. Configuração Automática

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/easyagenda-production)

### 2. Configuração Manual

```bash
# Instale a CLI da Vercel
npm i -g vercel

# Faça login
vercel login

# Deploy
vercel

# Configure variáveis de ambiente na dashboard da Vercel
```

### 3. Variáveis de Ambiente na Vercel

Configure as seguintes variáveis no painel da Vercel:

- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (URL do seu deploy)
- `GOOGLE_CLIENT_ID` (opcional)
- `GOOGLE_CLIENT_SECRET` (opcional)

### 4. Pipeline de Deploy

O projeto inclui GitHub Actions para CI/CD automático:

- **Build e Testes:** Executados em cada push
- **Deploy:** Automático na branch main
- **Preview:** Deploy de preview em PRs

## 📊 Monitoramento e Observabilidade

### Health Checks

Acesse `/api/health` para verificar a saúde do sistema:

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2025-01-01T00:00:00.000Z",
    "uptime": 123456,
    "checks": {
      "database": { "status": "healthy" },
      "memory": { "status": "healthy" },
      "environment": { "status": "healthy" }
    }
  }
}
```

### Métricas

Acesse `/api/metrics` (apenas admins) para ver métricas da aplicação:

- Requests por endpoint
- Tempo de resposta
- Uso de memória
- Erros e exceções

### Logs Estruturados

Todos os logs são estruturados em JSON para facilitar análise:

```json
{
  "timestamp": "2025-01-01T00:00:00.000Z",
  "level": "info",
  "message": "API Request",
  "method": "GET",
  "url": "/api/bookings",
  "requestId": "uuid-here"
}
```


## 🔒 Segurança

### Medidas Implementadas

- **Autenticação robusta** com NextAuth.js
- **Rate limiting** por IP e endpoint
- **CSRF protection** em operações sensíveis
- **Headers de segurança** (CSP, HSTS, etc.)
- **Sanitização de entrada** automática
- **Validação rigorosa** com Zod
- **Logs de auditoria** para ações críticas

### Headers de Segurança

```
Content-Security-Policy: default-src 'self'; ...
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Strict-Transport-Security: max-age=31536000
```

## 🌐 Internacionalização

O sistema está configurado para português brasileiro (pt-BR):

- Mensagens de erro em português
- Formatação de datas brasileira
- Validações localizadas
- Interface em português

## 📈 Performance

### Otimizações Implementadas

- **SSR/ISR** conforme necessário
- **Cache inteligente** no fetch
- **Lazy loading** de componentes
- **Otimização de imagens** automática
- **Bundle splitting** do Next.js
- **Edge Runtime** quando aplicável

### Métricas Lighthouse

O projeto visa atingir:

- **Performance:** ≥ 90
- **Accessibility:** ≥ 90
- **Best Practices:** ≥ 90
- **SEO:** ≥ 90

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Padrões de Código

- Use **ESLint** e **Prettier** para formatação
- Escreva **testes** para novas funcionalidades
- Documente com **JSDoc** quando necessário
- Siga os **padrões de commit** convencionais

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 🆘 Suporte

- **Documentação:** Este README
- **Issues:** GitHub Issues
- **Discussões:** GitHub Discussions

## 🔄 Changelog

### v1.0.0 (2025-01-01)

- ✨ Sistema completo de agendamento
- 🔐 Autenticação com NextAuth.js
- 🗄️ Integração com Turso Database
- 🎨 Interface moderna com Tailwind + shadcn/ui
- 🧪 Testes automatizados completos
- 🚀 Deploy na Vercel configurado
- 📊 Monitoramento e observabilidade
- 🔒 Segurança avançada implementada

---

**Desenvolvido com ❤️ usando Next.js, Turso e as melhores práticas de desenvolvimento.**

