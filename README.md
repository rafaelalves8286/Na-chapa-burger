# Na Chapa Burger · Comanda Digital

Sistema de pedidos para uma **dark kitchen de hambúrguer** (trabalho final · UNASP SP · Desenvolvimento Full-Stack · Prof. Thiago Silva).

- **Front-end:** Angular + Angular Material + TypeScript
- **Back-end:** Spring Boot 3 (Java 17+), Spring Security + JWT, Spring Data JPA, Flyway, Swagger
- **Banco:** MySQL 8 (migrations com Flyway)

## URLs de produção

> Preencher quando o deploy estiver no ar (RNF13).

| Camada | URL |
| --- | --- |
| Front-end | _a definir_ |
| Back-end / Swagger | _a definir_ (`/swagger-ui.html`) |
| Banco | MySQL gerenciado em nuvem _(a definir)_ |

## Como rodar o front-end

Requisitos: Node 20+ e npm.

```bash
cd frontend
npm install
npm start          # abre em http://localhost:4200
```

Por padrão o front roda em **modo mock** (`useMock: true` em `src/environments/environment.ts`):
os dados são falsos e ficam no navegador, então dá para testar o fluxo do cliente sem o back.
Contas de teste (senha `senha123`): `admin@email.com`, `gerente@email.com`, `cozinheiro@email.com`.
Clientes são criados pela tela de cadastro.

Para usar o back real: `useMock: false` e ajuste `apiUrl` nos arquivos de `src/environments/`.

## Como rodar o back-end

Requisitos: Java 17+ e MySQL 8 (o Maven vem junto, pelo `mvnw`).

1. Crie o banco e um usuário só para o projeto (no MySQL):
   ```sql
   CREATE DATABASE comanda_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
   CREATE USER 'comanda'@'localhost' IDENTIFIED BY 'SUA_SENHA';
   GRANT ALL PRIVILEGES ON comanda_digital.* TO 'comanda'@'localhost';
   ```
2. Na pasta `backend`, copie `.env.example` para `.env` e preencha a senha do banco e o `JWT_SECRET` (o `.env` não vai para o Git).
3. Rode:
   ```bash
   cd backend
   .\mvnw.cmd spring-boot:run      # Windows  (Linux/Mac: ./mvnw spring-boot:run)
   ```
   O Flyway cria as tabelas e o seed sozinho na primeira execução.
4. Swagger: http://localhost:8080/swagger-ui.html · Teste rápido: http://localhost:8080/api/health

Seed: `admin@email.com` / `senha123` (também `gerente@email.com` e `cozinheiro@email.com`, mesma senha).
Para o front usar este back: `useMock: false` em `frontend/src/environments/environment.ts`.

## Estrutura do front

```
frontend/src/app
├── core/           models (contrato da API), services, guards, interceptor, mock
├── layouts/        cliente-layout e admin-layout
└── features/
    ├── cliente/    cardápio, prato, carrinho, login, cadastro, checkout, pedido, meus pedidos
    └── admin/      painel (em construção)
```

## Status dos blocos de funcionalidade (SRS seção 9.2)

| # | Bloco | Front | Back |
| - | ----- | :---: | :--: |
| 1 | Cardápio público e carrinho | ✅ (mock) | ✅ |
| 2 | Jornada do pedido do cliente | ✅ | ✅ |
| 3 | CRUD de cardápio | ✅ | ✅ |
| 4 | Ficha técnica e custos | ⬜ | ⬜ |
| 5 | Pedidos e cozinha | ✅ (tela da cozinha) | ✅ |
| 6 | Integração pedido-estoque | ⬜ | ⬜ |
| 7 | Fornecedores e compras | ⬜ | ⬜ |
| 8 | Controle de estoque | ⬜ | ⬜ |
| 9 | Dashboard | ⬜ | ⬜ |
| 10 | Autenticação e RBAC | ✅ (guards/interceptor) | 🟡 JWT/BCrypt/login/cadastro (falta CRUD de usuários) |
