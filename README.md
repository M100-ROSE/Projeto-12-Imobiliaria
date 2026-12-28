# Sistema de Gestão Imobiliária - Projeto 12

API REST em **Fastify** + **MongoDB (Mongoose)** para imóveis, clientes, contratos, visitas e estoque, com autenticação JWT. O frontend React permite login, dashboard e CRUD de imóveis.

## Tecnologias

- **Frontend:** React 18, React Router, Axios, CSS próprio
- **Backend:** Node.js 18+, Fastify 4, `@fastify/cors`, `@fastify/helmet`
- **Banco:** MongoDB
- **Autenticação:** JWT (`jsonwebtoken`) e hash com `bcryptjs`
- **Testes:** Jest (estruturais e de integração com MongoDB)

## Estrutura

```
backend/
  server.js
  src/
    controllers/
    middleware/
    models/
    routes/
    utils/
  tests/imobiliaria.test.js
frontend/
  src/
    pages/
    services/
    config.js
  public/
```

## Configuração

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start        # ou npm run dev
```

Variáveis de ambiente:

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `JWT_SECRET` | Sim | Segredo para assinar/validar tokens JWT. O servidor não inicia sem ela. |
| `MONGO_URI` | Recomendada | URI do MongoDB. Padrão: `mongodb://localhost:27017/imobiliaria_db`. |
| `PORT` | Não | Porta HTTP do backend. Padrão: `5000`. |
| `CORS_ORIGIN` | Não | Origens permitidas, separadas por vírgula. Padrão: `http://localhost:3000`. |

O backend precisa de um MongoDB acessível. Exemplo com Docker:

```bash
docker run -d --name imobiliaria-mongo -p 27017:27017 mongo:7
```

### Frontend

```bash
cd frontend
npm install
npm start        # http://localhost:3000
```

O frontend usa `REACT_APP_API_URL` (padrão `http://localhost:5000`). A tela de login autentica em `/api/auth/login`; o usuário pode ser criado via `POST /api/auth/register`.

## API

Exceto `/api/health` e `/api/auth/*`, todas as rotas exigem `Authorization: Bearer <token>`.

### Autenticação

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/health` | Verifica se o servidor está online. |
| `POST` | `/api/auth/register` | Cria usuário (`name`, `email`, `password`, `role` opcional). |
| `POST` | `/api/auth/login` | Autentica com `email` e `password` e retorna o token JWT. |

### Imóveis (`Property`)

Campos principais: `title`, `description`, `type` (`casa`, `apartamento`, `sobrado`, `lote`, `sala_comercial`, `loja`, `outro`), `status` (`disponivel`, `alugado`, `vendido`, `reservado`, `manutencao`), `address` (`city` e `state` obrigatórios, além de `street`, `number`, `complement`, `neighborhood`, `zip`), `bedrooms`, `bathrooms`, `suites`, `parkingSpaces`, `area`, `salePrice`, `rentPrice`, `iptu`, `condoFee`, `features`, `images`, `owner`, `active`. O `createdBy` é preenchido com o usuário autenticado.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/imoveis` | Lista imóveis; aceita `?status=`, `?type=`, `?city=` (busca parcial) e `?active=true/false`. |
| `GET` | `/api/imoveis/{id}` | Busca imóvel por ID. |
| `POST` | `/api/imoveis` | Cria imóvel. |
| `PUT` | `/api/imoveis/{id}` | Atualiza imóvel. |
| `DELETE` | `/api/imoveis/{id}` | Remove imóvel. |

### Clientes (`Client`)

Campos principais: `name`, `phone` (obrigatórios), `email`, `document`, `type` (`comprador`, `locatario`, `vendedor`, `proprietario`), `status` (`lead`, `cliente`, `inativo`), `preferences`, `assignedTo`, `observations`. O `assignedTo` é definido com o usuário autenticado na criação.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/clientes` | Lista clientes; aceita `?status=`, `?type=` e `?assignedTo=`. |
| `GET` | `/api/clientes/{id}` | Busca cliente por ID. |
| `POST` | `/api/clientes` | Cria cliente. |
| `PUT` | `/api/clientes/{id}` | Atualiza cliente. |
| `DELETE` | `/api/clientes/{id}` | Remove cliente. |

### Contratos (`Contract`)

Campos principais: `property` (ID), `client` (ID), `type` (`aluguel`, `compra`), `startDate`, `endDate`, `value`, `dueDay`, `deposit`, `status` (`ativo`, `encerrado`, `cancelado`, `atrasado`), `signedAt`, `terminatedAt`, `documents`. `property`, `client`, `type`, `startDate` e `value` são obrigatórios. O `createdBy` é preenchido pelo token.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/contratos` | Lista contratos; aceita `?status=` e `?type=`. |
| `GET` | `/api/contratos/{id}` | Busca contrato por ID (com imóvel e cliente populados). |
| `POST` | `/api/contratos` | Cria contrato. |
| `PUT` | `/api/contratos/{id}` | Atualiza contrato. |
| `DELETE` | `/api/contratos/{id}` | Remove contrato. |

### Visitas (`Visit`)

Campos principais: `property` (ID), `client` (ID), `scheduledDate`, `status` (`agendada`, `realizada`, `cancelada`, `nao_compareceu`), `attendedBy`, `notes`, `feedback`. `property`, `client` e `scheduledDate` são obrigatórios. O `attendedBy` é preenchido com o usuário autenticado na criação.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/visitas` | Lista visitas; aceita `?status=`, `?property=` e `?client=`. |
| `GET` | `/api/visitas/{id}` | Busca visita por ID (com imóvel e cliente populados). |
| `POST` | `/api/visitas` | Cria visita. |
| `PUT` | `/api/visitas/{id}` | Atualiza visita. |
| `DELETE` | `/api/visitas/{id}` | Remove visita. |

### Estoque (`Inventory`)

Campos principais: `name`, `sku` (único), `quantity`, `minQuantity`, `maxQuantity`, `unit`, `category`, `price`, `supplier`, `status`.

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/api/estoque` | Lista itens; aceita `?category=` e `?lowStock=true`. |
| `GET` | `/api/estoque/{id}` | Busca item por ID. |
| `POST` | `/api/estoque` | Cria item. |
| `PUT` | `/api/estoque/{id}` | Atualiza item. |
| `DELETE` | `/api/estoque/{id}` | Remove item. |
| `PUT` | `/api/estoque/{id}/stock` | Define a quantidade (`{"quantity": 10}`). |

### Rotas ainda não implementadas

Os arquivos `financeiro.js`, `relatorios.js`, `usuarios.js` e `vendas.js` existem, mas não possuem endpoints implementados.

## Testes

```bash
cd backend
npm test
```

- Sem `MONGO_URI`, executam 6 testes estruturais.
- Com `MONGO_URI`, executam também 7 testes de integração contra MongoDB (health, registro/login e CRUD de imóveis, clientes, contratos, visitas e estoque).

Exemplo:

```bash
MONGO_URI=mongodb://127.0.0.1:27017/imobiliaria_test npm test
```

No PowerShell:

```powershell
$env:MONGO_URI="mongodb://127.0.0.1:27017/imobiliaria_test"; npm test
```

Build do frontend:

```bash
cd frontend
npm run build
```

## Limitações conhecidas

- O frontend cobre login, dashboard e CRUD de imóveis; clientes, contratos, visitas e estoque são acessíveis apenas pela API.
- Não há tela de cadastro de usuário no frontend (use `POST /api/auth/register`).
- Não há cálculo automático de comissão nem geração de relatórios/financeiro.
