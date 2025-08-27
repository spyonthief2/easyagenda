# Guia de Deploy - EasyAgenda

Este documento fornece instruções detalhadas para fazer deploy do EasyAgenda em diferentes ambientes.

## 🚀 Deploy na Vercel (Recomendado)

### Pré-requisitos

1. Conta no [Vercel](https://vercel.com)
2. Conta no [Turso](https://turso.tech)
3. Repositório Git (GitHub, GitLab, Bitbucket)

### Passo a Passo

#### 1. Preparar o Banco de Dados

```bash
# Instalar Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Login
turso auth login

# Criar banco de produção
turso db create easyagenda-prod

# Obter URL do banco
turso db show easyagenda-prod

# Criar token de produção
turso db tokens create easyagenda-prod
```

#### 2. Deploy via Dashboard Vercel

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Conecte seu repositório Git
3. Configure as variáveis de ambiente:

```env
TURSO_DATABASE_URL=libsql://your-prod-database.turso.io
TURSO_AUTH_TOKEN=your-prod-token
NEXTAUTH_SECRET=your-super-secret-key-32-chars-min
NEXTAUTH_URL=https://your-app.vercel.app
GOOGLE_CLIENT_ID=your-google-client-id (opcional)
GOOGLE_CLIENT_SECRET=your-google-client-secret (opcional)
LOG_LEVEL=info
RATE_LIMIT_ENABLED=true
```

4. Clique em "Deploy"

#### 3. Deploy via CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Configurar variáveis de ambiente
vercel env add TURSO_DATABASE_URL
vercel env add TURSO_AUTH_TOKEN
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL

# Deploy para produção
vercel --prod
```

#### 4. Configurar Domínio Customizado

```bash
# Adicionar domínio
vercel domains add yourdomain.com

# Configurar DNS
# Adicione um registro CNAME apontando para cname.vercel-dns.com
```

### Configurações Avançadas

#### Build Settings

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "devCommand": "npm run dev"
}
```

#### Headers de Segurança

Adicione no `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        }
      ]
    }
  ]
}
```

## 🐳 Deploy com Docker

### Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - TURSO_DATABASE_URL=${TURSO_DATABASE_URL}
      - TURSO_AUTH_TOKEN=${TURSO_AUTH_TOKEN}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - NEXTAUTH_URL=${NEXTAUTH_URL}
    restart: unless-stopped
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped
```

### Comandos Docker

```bash
# Build da imagem
docker build -t easyagenda .

# Executar container
docker run -p 3000:3000 --env-file .env easyagenda

# Com Docker Compose
docker-compose up -d
```

## ☁️ Deploy na AWS

### AWS App Runner

1. Crie um `apprunner.yaml`:

```yaml
version: 1.0
runtime: nodejs18
build:
  commands:
    build:
      - npm install
      - npm run build
run:
  runtime-version: 18
  command: npm start
  network:
    port: 3000
    env: PORT
  env:
    - name: NODE_ENV
      value: production
```

2. Configure via AWS Console ou CLI:

```bash
aws apprunner create-service \
  --service-name easyagenda \
  --source-configuration '{
    "ImageRepository": {
      "ImageIdentifier": "your-ecr-repo",
      "ImageConfiguration": {
        "Port": "3000"
      }
    }
  }'
```

### AWS ECS + Fargate

1. Crie um `task-definition.json`:

```json
{
  "family": "easyagenda",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "256",
  "memory": "512",
  "executionRoleArn": "arn:aws:iam::account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "easyagenda",
      "image": "your-ecr-repo:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "secrets": [
        {
          "name": "TURSO_DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:region:account:secret:easyagenda/turso-url"
        }
      ]
    }
  ]
}
```

## 🌐 Deploy no Netlify

### netlify.toml

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
```

### Deploy

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy

# Deploy para produção
netlify deploy --prod
```

## 🔧 Configurações de Produção

### Variáveis de Ambiente Obrigatórias

```env
# Database
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=your-auth-token

# Authentication
NEXTAUTH_SECRET=your-32-char-secret-key
NEXTAUTH_URL=https://yourdomain.com

# Optional
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
LOG_LEVEL=info
RATE_LIMIT_ENABLED=true
```

### Otimizações de Performance

#### next.config.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@libsql/client'],
  },
  images: {
    domains: ['lh3.googleusercontent.com'],
    formats: ['image/webp', 'image/avif'],
  },
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  httpAgentOptions: {
    keepAlive: true,
  },
};

module.exports = nextConfig;
```

### Monitoramento em Produção

#### Health Checks

Configure health checks para:

- `/api/health` - Status geral da aplicação
- `/api/metrics` - Métricas de performance (apenas admins)

#### Logs

Configure agregação de logs:

```bash
# Vercel
vercel logs --follow

# Docker
docker logs -f container-name

# AWS CloudWatch
aws logs tail /aws/apprunner/easyagenda --follow
```

### Backup do Banco de Dados

```bash
# Backup automático do Turso
turso db dump easyagenda-prod --output backup-$(date +%Y%m%d).sql

# Restaurar backup
turso db shell easyagenda-prod < backup-20250101.sql
```

## 🔒 Segurança em Produção

### SSL/TLS

- **Vercel:** SSL automático
- **AWS:** Use AWS Certificate Manager
- **Docker:** Configure nginx com Let's Encrypt

### Firewall

Configure regras de firewall para permitir apenas:

- HTTP (80) e HTTPS (443) para tráfego web
- SSH (22) apenas para IPs específicos (se aplicável)

### Secrets Management

- **Vercel:** Environment Variables
- **AWS:** AWS Secrets Manager
- **Docker:** Docker Secrets

## 📊 Monitoramento

### Métricas Recomendadas

- Response time
- Error rate
- Throughput
- Database connections
- Memory usage
- CPU usage

### Alertas

Configure alertas para:

- Error rate > 5%
- Response time > 2s
- Database connection failures
- Memory usage > 80%

## 🚨 Troubleshooting

### Problemas Comuns

#### Build Failures

```bash
# Limpar cache
npm run clean
rm -rf .next node_modules
npm install
npm run build
```

#### Database Connection Issues

```bash
# Verificar conectividade
turso db shell your-database
.tables
```

#### Environment Variables

```bash
# Verificar variáveis
vercel env ls
# ou
printenv | grep TURSO
```

### Logs de Debug

```bash
# Ativar logs detalhados
LOG_LEVEL=debug npm start
```

## 📞 Suporte

Para problemas de deploy:

1. Verifique os logs da plataforma
2. Confirme as variáveis de ambiente
3. Teste localmente primeiro
4. Consulte a documentação da plataforma
5. Abra uma issue no repositório

---

**Este guia cobre os principais cenários de deploy. Para configurações específicas, consulte a documentação da plataforma escolhida.**

