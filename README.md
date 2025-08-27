# EasyAgenda Express

Sistema de agendamento de salas desenvolvido com Node.js, Express e SQLite/Turso, sem frameworks frontend.

## 🚀 Características

- **Backend**: Node.js + Express
- **Frontend**: HTML, CSS e JavaScript vanilla (sem frameworks)
- **Banco de dados**: SQLite com Turso
- **Autenticação**: JWT
- **Deploy**: Vercel

## 📋 Funcionalidades

- ✅ Sistema de autenticação com JWT
- ✅ Gestão de usuários (admin, user, maintenance)
- ✅ Cadastro e gestão de salas
- ✅ Sistema de agendamento com validação de conflitos
- ✅ Dashboard com estatísticas
- ✅ Interface responsiva
- ✅ Rate limiting e segurança
- ✅ Logs estruturados

## 🛠️ Instalação

### 1. Clone o repositório

```bash
git clone <repository-url>
cd easyagenda-express
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o banco Turso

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

### 4. Configure as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Database
TURSO_DATABASE_URL=libsql://your-database-url.turso.io
TURSO_AUTH_TOKEN=your-auth-token

# Server
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Rate Limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logs
LOG_LEVEL=info
```

### 5. Configure o banco de dados

```bash
# Gerar e aplicar migrations
npm run db:generate
npm run db:push

# Popular com dados de exemplo
npm run db:seed
```

### 6. Execute o projeto

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

Acesse: http://localhost:3000

## 🔐 Credenciais de Teste

O sistema vem com usuários pré-configurados:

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

### Marketing
- **Email:** maria@empresa.com
- **Senha:** 123456
- **Permissões:** Agendamento e visualização

## 📁 Estrutura do Projeto

```
easyagenda-express/
├── src/
│   ├── config/
│   │   └── database.js          # Configuração do banco
│   ├── controllers/
│   │   ├── authController.js    # Controlador de autenticação
│   │   ├── bookingController.js # Controlador de agendamentos
│   │   └── roomController.js    # Controlador de salas
│   ├── middleware/
│   │   ├── auth.js             # Middleware de autenticação
│   │   ├── errorHandler.js     # Tratamento de erros
│   │   └── validation.js       # Validação de dados
│   ├── models/
│   │   └── schema.js           # Schema do banco (Drizzle)
│   ├── routes/
│   │   ├── auth.js             # Rotas de autenticação
│   │   ├── bookings.js         # Rotas de agendamentos
│   │   ├── rooms.js            # Rotas de salas
│   │   └── index.js            # Rotas principais
│   ├── scripts/
│   │   └── seed.js             # Script de seed
│   ├── services/
│   │   ├── authService.js      # Serviço de autenticação
│   │   ├── bookingService.js   # Serviço de agendamentos
│   │   └── roomService.js      # Serviço de salas
│   └── utils/
│       ├── auth.js             # Utilitários de autenticação
│       └── validation.js       # Esquemas de validação
├── public/
│   ├── css/
│   │   └── styles.css          # Estilos CSS
│   └── js/
│       └── app.js              # JavaScript da aplicação
├── views/
│   └── index.html              # Página principal
├── server.js                   # Servidor principal
├── vercel.json                 # Configuração do Vercel
└── package.json                # Dependências e scripts
```

## 🚀 Deploy na Vercel

### 1. Configuração Automática

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/easyagenda-express)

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
- `JWT_SECRET`
- `NODE_ENV=production`
- `RATE_LIMIT_ENABLED=true`

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Inicia servidor de desenvolvimento
npm start               # Inicia servidor de produção

# Banco de Dados
npm run db:generate     # Gera migrations
npm run db:push         # Aplica schema ao banco
npm run db:studio       # Abre Drizzle Studio
npm run db:seed         # Popula banco com dados de exemplo

# Build
npm run build           # Build para produção
```

## 📊 API Endpoints

### Autenticação
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Dados do usuário atual

### Salas
- `GET /api/rooms` - Listar salas
- `GET /api/rooms/:id` - Obter sala por ID
- `POST /api/rooms` - Criar sala (admin)
- `PUT /api/rooms/:id` - Atualizar sala (admin)
- `DELETE /api/rooms/:id` - Remover sala (admin)

### Agendamentos
- `GET /api/bookings` - Listar agendamentos
- `GET /api/bookings/:id` - Obter agendamento por ID
- `POST /api/bookings` - Criar agendamento
- `PUT /api/bookings/:id` - Atualizar agendamento
- `DELETE /api/bookings/:id` - Cancelar agendamento

### Health Check
- `GET /api/health` - Status da aplicação

## 🔒 Segurança

- Autenticação JWT
- Rate limiting
- Headers de segurança (Helmet)
- Validação de entrada (Zod)
- CORS configurado
- Sanitização de dados

## 🌐 Tecnologias Utilizadas

### Backend
- Node.js
- Express.js
- Drizzle ORM
- Turso Database (SQLite)
- JWT para autenticação
- Zod para validação
- Helmet para segurança
- Morgan para logs

### Frontend
- HTML5
- CSS3 (Grid, Flexbox, Custom Properties)
- JavaScript ES6+
- Font Awesome (ícones)
- Google Fonts (Inter)

### Deploy
- Vercel
- Turso Cloud Database

## 📝 Licença

Este projeto está sob a licença MIT.

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📞 Suporte

Para suporte, abra uma issue no GitHub ou entre em contato através do email.

---

**Desenvolvido com ❤️ usando Node.js, Express e as melhores práticas de desenvolvimento.**

