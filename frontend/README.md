# SGEC · Frontend

React 18 + Vite + React Router. Consome a API do backend (`backend/src`, repositório SGEC).

## Como rodar

1. Banco novo: rode `database/01`, `02`, `03`, `05`, `06` e só depois `04` (o seed usa colunas criadas pelo `05`; na ordem 01→06 ele falha em `companies.name`). Depois suba o backend (`cd backend && node src/server.js`, porta 3000).
2. Neste diretório:

```bash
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

- Dias da semana seguem a API: 1 = segunda … 7 = domingo. Cada dia pode ter várias janelas; janelas sem "externos" só aceitam reservas do gestor.
- Tipos de espaço aceitos pelo banco: `COWORKING`, `LAB`, `MEETING_ROOM`.
- `PUT /bookings/:id` não altera o status (o serviço mantém o status atual); por isso aprovar, recusar e cancelar usam as rotas próprias.
- `DELETE /bookings/:id` apenas cancela a reserva (não existe exclusão física).
- Fora desta versão: perfil Recepção / Apoio local (check-in/check-out), QR Code, anexar insumos à reserva como itens separados e notificações por e-mail/WhatsApp.
- O frontend tem dois perfis: gestor (`ADMIN`) e solicitante (qualquer outro perfil, como `USER`).
