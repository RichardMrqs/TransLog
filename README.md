# 🚚 ERPTransLog - Sistema de Gerenciamento de Frota

Sistema completo de rastreamento e gestão de frota de transporte em tempo real, com mapa interativo, WebSocket para atualizações instantâneas e relatórios detalhados.

## 🎯 Funcionalidades

- ✅ **Rastreamento em Tempo Real** - Visualização de veículos no mapa com atualizações via WebSocket
- ✅ **Gestão de Motoristas** - CRUD completo de motoristas com controle de CNH e tempo de trabalho
- ✅ **Gestão de Caminhões** - Cadastro e acompanhamento de veículos da frota
- ✅ **Gestão de Rotas** - Planejamento e acompanhamento de rotas com cálculo automático de KM
- ✅ **Relatórios Dinâmicos** - Filtros avançados e exportação para CSV
- ✅ **Autenticação JWT** - Sistema seguro de login e proteção de rotas
- ✅ **Interface Moderna** - Design dark mode responsivo e intuitivo

## 🚀 Tecnologias

### Backend
- **Node.js** 18+ com ES Modules
- **Express** - Framework web minimalista
- **Prisma ORM** - Gerenciamento de banco de dados
- **PostgreSQL** - Banco de dados relacional
- **Socket.IO** - Comunicação em tempo real via WebSocket
- **JWT** - Autenticação e autorização
- **bcryptjs** - Criptografia de senhas

### Frontend
- **React 18** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Vite** - Build tool ultrarrápida
- **Leaflet** - Mapas interativos
- **Socket.IO Client** - WebSocket client
- **Axios** - Cliente HTTP

## 📦 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** 18.x ou superior ([Download](https://nodejs.org/))
- **PostgreSQL** 14.x ou superior ([Download](https://www.postgresql.org/download/))
- **npm** ou **pnpm** (vem com Node.js)
- **Git** (opcional, para clonar o repositório)

## 🔧 Instalação

### 1. Clone o repositório (ou extraia o ZIP)

```bash
git clone <url-do-repositorio>
cd "ERP TransLog"
```

### 2. Configurar o Backend

```bash
cd backend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações do PostgreSQL

# Executar migrations do banco de dados
npx prisma migrate dev

# Popular banco com usuário admin
npx prisma db seed

# Iniciar servidor de desenvolvimento
npm run dev
```

O backend estará rodando em `http://localhost:4000`

### 3. Configurar o Frontend

```bash
cd ../frontend

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

O frontend estará rodando em `http://localhost:5173`

## 🔐 Credenciais Padrão

Após executar o seed do banco de dados, use estas credenciais para fazer login:

- **Email:** `admin@admin.com`
- **Senha:** `123456`

> ⚠️ **IMPORTANTE:** Altere essas credenciais em produção!

## 📡 Endpoints da API

### Autenticação

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/auth/login` | Fazer login e obter token JWT | Não |

**Exemplo de requisição:**
```json
{
  "email": "admin@admin.com",
  "password": "123456"
}
```

### Motoristas

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/drivers` | Listar todos os motoristas | Sim |
| GET | `/drivers/:id` | Buscar motorista por ID | Sim |
| POST | `/drivers` | Criar novo motorista | Sim |
| PUT | `/drivers/:id` | Atualizar motorista | Sim |
| DELETE | `/drivers/:id` | Remover motorista | Sim |

### Caminhões

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/trucks` | Listar todos os caminhões | Sim |
| POST | `/trucks` | Criar novo caminhão | Sim |

### Rotas

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/routes` | Listar rotas (com filtro opcional) | Sim |
| GET | `/routes/:id` | Buscar rota por ID | Sim |
| POST | `/routes` | Criar nova rota | Sim |
| PUT | `/routes/:id` | Atualizar rota | Sim |
| DELETE | `/routes/:id` | Remover rota | Sim |

### Veículos

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/vehicles` | Listar todos os veículos | Sim |
| POST | `/vehicles` | Criar novo veículo | Sim |
| PUT | `/vehicles/:id` | Atualizar localização do veículo | Sim |

### Relatórios

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| GET | `/reports` | Gerar relatório com filtros | Sim |

**Query params disponíveis:**
- `driver` - Filtrar por nome do motorista
- `truck` - Filtrar por placa do caminhão
- `status` - Filtrar por status (planejada, em_andamento, concluida)
- `periodStart` - Data inicial (ISO 8601)
- `periodEnd` - Data final (ISO 8601)

## 🌐 WebSocket Events

### Servidor → Cliente

| Evento | Descrição | Payload |
|--------|-----------|---------|
| `positions:changed` | Atualização de posição de veículo | `{ vehicleId, lat, lng, status }` |
| `events:changed` | Novo evento de veículo | `{ vehicleId, message, timestamp }` |

### Cliente → Servidor

(Eventos customizados podem ser adicionados conforme necessário)

## 🗂️ Estrutura do Projeto

```
ERP TransLog/
├── backend/
│   ├── prisma/
│   │   ├── migrations/          # Migrations do banco de dados
│   │   ├── schema.prisma        # Schema do Prisma
│   │   └── seed.js              # Dados iniciais
│   ├── src/
│   │   ├── config/              # Configurações (Prisma client)
│   │   ├── controllers/         # Lógica de negócio
│   │   ├── middlewares/         # Middlewares (auth)
│   │   ├── routes/              # Definição de rotas
│   │   ├── services/            # Serviços (relatórios)
│   │   ├── app.js               # Configuração Express
│   │   └── server.js            # Servidor HTTP + Socket.IO
│   ├── .env                     # Variáveis de ambiente (não commitado)
│   ├── .env.example             # Template de variáveis
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/          # Componentes reutilizáveis
    │   ├── hooks/               # Custom hooks (useSocket)
    │   ├── pages/               # Páginas da aplicação
    │   ├── services/            # Serviços (API client)
    │   ├── app.tsx              # Componente raiz
    │   ├── main.tsx             # Entry point
    │   └── index.css            # Estilos globais
    ├── index.html
    ├── vite.config.ts
    ├── tsconfig.json
    └── package.json
```

## 🐳 Docker (Opcional)

### Usando Docker Compose

```bash
# Na raiz do projeto
docker-compose up -d
```

Isso iniciará:
- PostgreSQL na porta 5432
- Backend na porta 4000
- Frontend na porta 5173

## 🧪 Comandos Úteis

### Backend

```bash
# Desenvolvimento com auto-reload
npm run dev

# Produção
npm start

# Gerar Prisma Client
npx prisma generate

# Criar nova migration
npx prisma migrate dev --name nome_da_migration

# Abrir Prisma Studio (GUI do banco)
npx prisma studio

# Popular banco de dados
npx prisma db seed
```

### Frontend

```bash
# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview do build
npm run preview
```

## 🔒 Autenticação

O sistema usa **JWT (JSON Web Tokens)** para autenticação. Após o login, o token é armazenado no `localStorage` do navegador e enviado automaticamente em todas as requisições através do interceptor do Axios.

**Fluxo de autenticação:**
1. Usuário faz login via POST `/auth/login`
2. Backend valida credenciais e retorna token JWT
3. Frontend armazena token no localStorage
4. Token é incluído no header `Authorization: Bearer <token>` em todas as requisições
5. Backend valida token no middleware `auth` antes de processar requisições protegidas

## 🛠️ Desenvolvimento

### Adicionar novo modelo ao banco de dados

1. Edite `backend/prisma/schema.prisma`
2. Execute `npx prisma migrate dev --name nome_da_migration`
3. Execute `npx prisma generate`

### Criar nova página no frontend

1. Crie arquivo em `frontend/src/pages/NomeDaPagina.tsx`
2. Adicione rota no `app.tsx`
3. Adicione botão na `Navbar.tsx`

## 📝 Variáveis de Ambiente

### Backend (.env)

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/fleet_management"
JWT_SECRET="seu_segredo_aqui"
PORT=4000
```

### Frontend (opcional)

Crie `.env` na pasta frontend para configurar URLs dinâmicas:

```env
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000
```

## 🐛 Troubleshooting

### Erro: "Cannot find module '@prisma/client'"

```bash
cd backend
npx prisma generate
```

### Erro: "Port 4000 already in use"

Altere a porta no arquivo `.env` do backend ou mate o processo:

```bash
# Linux/Mac
lsof -ti:4000 | xargs kill -9

# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F
```

### Erro de conexão com PostgreSQL

Verifique se:
1. PostgreSQL está rodando
2. Credenciais no `.env` estão corretas
3. Banco de dados `fleet_management` foi criado

```sql
-- Criar banco manualmente
CREATE DATABASE fleet_management;
```

## 📄 Licença

Este projeto está sob a licença MIT.

## 👥 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues e pull requests.

## 📞 Suporte

Para dúvidas ou problemas, abra uma issue no repositório.

---

**Desenvolvido com ❤️ para gestão eficiente de frotas de transporte**
