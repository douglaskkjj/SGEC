# SGEC · Sistema de Gestão de Espaços Compartilhados

Sistema para reservar coworkings, salas de reunião e laboratórios. O solicitante pede a reserva e o gestor aprova ou recusa.

## Estrutura

| Pasta | O que tem |
|---|---|
| `backend/` | API em Node.js + Express + PostgreSQL (`backend/src`) |
| `frontend/` | Interface em React 18 + Vite + React Router |
| `database/` | Scripts SQL para criar o banco e os dados de exemplo |

## Como rodar

1. **Banco:** crie um banco PostgreSQL e rode os scripts de `database/` na ordem `01`, `02`, `03`, `05`, `06` e só depois `04`. O seed (`04`) usa colunas criadas pelo `05`; na ordem 01→06 ele falha em `companies.name`.
2. **Backend** (porta 3000):

   ```bash
   cd backend
   npm install
   cp .env.example .env   # preencha os dados do banco e o JWT_SECRET
   node src/server.js
   ```

   A documentação da API (Swagger) fica em http://localhost:3000/api-docs.
3. **Frontend** (porta 5173):

   ```bash
   cd frontend
   npm install
   cp .env.example .env   # ajuste VITE_API_URL se a API não estiver em http://localhost:3000/api
   npm run dev            # http://localhost:5173
   ```

Contas do seed: `admin@sgec.com` / `AdminTeste123!` (gestor) e `joao@email.com` / `Senha123!` (solicitante).

## Telas

| Perfil | Tela | Rota | API usada |
|---|---|---|---|
| Todos | Login e Cadastro PF/PJ (CPF, CNPJ, empresa) | `/login`, `/cadastro` | `POST /auth/login`, `POST /users` |
| Gestor | Painel de aprovações (aprovar / recusar com justificativa) | `/` | `POST /bookings/:id/approve`, `/reject` |
| Gestor | Espaços e regras: CRUD, janelas semanais, bloqueios | `/espacos` | `/spaces`, `/spaces/:id/availability`, `/spaces/:id/blocks` |
| Gestor | Relatórios e ocupação | `/relatorios` | `GET /dashboard` |
| Solicitante | Catálogo de espaços | `/espacos` | `GET /spaces`, `/spaces/availability` |
| Todos | Agenda (dia/semana/mês: livre, ocupado, pendente, bloqueado) | `/agenda` | `GET /spaces/:id/calendar` |
| Gestor e solicitante | Solicitações / Meus agendamentos, com linha do tempo | `/reservas` | `/bookings`, `/bookings/:id/history`, `/cancel` |

## Observações

- O sistema tem dois perfis: gestor (`ADMIN`) e solicitante (qualquer outro perfil, como `USER`).
- Dias da semana seguem a API: 1 = segunda … 7 = domingo. Cada dia pode ter várias janelas; janelas sem "externos" só aceitam reservas do gestor.
- Tipos de espaço aceitos pelo banco: `COWORKING`, `LAB`, `MEETING_ROOM`.
- `PUT /bookings/:id` não altera o status (o serviço mantém o status atual); por isso aprovar, recusar e cancelar usam as rotas próprias.
- `DELETE /bookings/:id` apenas cancela a reserva (não existe exclusão física).
- Fora desta versão: perfil Recepção / Apoio local (check-in/check-out), QR Code, anexar insumos à reserva como itens separados e notificações por e-mail/WhatsApp.
