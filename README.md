# Na Chapa Burger · Comanda Digital

Sistema web completo de pedidos e gestão para uma **dark kitchen de hambúrguer**. O cliente monta o pedido pelo site; a cozinha acompanha e dá andamento; a gerência controla cardápio, fichas técnicas, custos e estoque; e o administrador acompanha o resultado financeiro e gerencia a equipe.

> Trabalho final de Desenvolvimento Full-Stack · UNASP SP.

---

## ✨ O que o sistema faz

**Cliente (site público)**
- Navega pelo cardápio por categorias, com fotos e descrição
- Escolhe sabores quando o item exige (ex.: refrigerante) e monta o carrinho
- Cria conta, finaliza o pedido e acompanha o status em tempo real

**Cozinha**
- Painel dos pedidos em andamento, com os detalhes de cada item
- Avança o status do pedido pelo fluxo (recebido → confirmado → em preparo → pronto → saiu → finalizado)

**Gerência**
- CRUD de cardápio (categorias e pratos, com upload de foto)
- **Ficha técnica** de cada prato e cálculo automático de **custo** e **food cost %** (com alerta quando passa de 35%)
- **Estoque**: saldo de cada ingrediente, baixa automática na confirmação do pedido e estorno no cancelamento, entradas e ajustes manuais, alerta de estoque mínimo

**Administração**
- **Dashboard financeiro**: faturamento, ticket médio, CMV, lucro/margem, vendas por dia e ranking dos mais vendidos
- **Gestão de usuários**: cadastro e controle de acesso da equipe (admin, gerente, cozinheiro) e dos clientes

Cada perfil enxerga só o que lhe compete (controle de acesso por papel).

---

## 🧰 Tecnologias

| Camada | Stack |
| --- | --- |
| Front-end | Angular + Angular Material + TypeScript |
| Back-end | Spring Boot 3 (Java 17+), Spring Security + JWT, Spring Data JPA, Flyway, Swagger |
| Banco | MySQL 8 (migrations versionadas com Flyway) |

---

## 🌐 Ambiente de produção

> O back-end roda no plano gratuito do Render e hiberna após inatividade: o primeiro acesso pode levar ~50 segundos.

| Camada | URL |
| --- | --- |
| Front-end (site) | https://na-chapa-burger.vercel.app |
| Back-end (API) | https://na-chapa-burger.onrender.com |
| Swagger (documentação da API) | https://na-chapa-burger.onrender.com/swagger-ui.html |

---

## 🔑 Usuários de teste

Todos com a senha **`senha123`**:

| Perfil | E-mail |
| --- | --- |
| Administrador | `admin@email.com` |
| Gerente | `gerente@email.com` |
| Cozinheiro | `cozinheiro@email.com` |

Clientes são criados pela própria tela de cadastro do site.

---

## ▶️ Como rodar localmente

**Pré-requisitos:** Java 17+, Node 20+ e MySQL 8.

### 1. Banco de dados
No MySQL, crie o banco e o usuário do projeto:
```sql
CREATE DATABASE comanda_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'comanda'@'localhost' IDENTIFIED BY 'SUA_SENHA';
GRANT ALL PRIVILEGES ON comanda_digital.* TO 'comanda'@'localhost';
```

### 2. Back-end
Na pasta `backend`, crie um arquivo `.env` com a senha do banco e o segredo do JWT (não vai para o Git):
```
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/comanda_digital
SPRING_DATASOURCE_USERNAME=comanda
SPRING_DATASOURCE_PASSWORD=SUA_SENHA
JWT_SECRET=uma-chave-bem-grande-e-secreta
```
Depois rode:
```bash
cd backend
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
```
O Flyway cria as tabelas e os dados iniciais na primeira execução.
API em `http://localhost:8080` · Swagger em `http://localhost:8080/swagger-ui.html`.

### 3. Front-end
```bash
cd frontend
npm install
npm start                     # abre em http://localhost:4200
```
O front consome a API em `http://localhost:8080/api` (configurável em `src/environments/`).

---

## 📁 Estrutura

```
backend/   API Spring Boot (models, repositories, services, controllers, security, migrations Flyway)
frontend/  App Angular (core: models/services/guards; layouts; features: cliente e admin)
```

---

## ✅ Status

| Módulo | Situação |
| --- | :---: |
| Autenticação, perfis e controle de acesso | ✅ |
| Cardápio público, carrinho e pedido do cliente | ✅ |
| Painel da cozinha | ✅ |
| Cardápio, ficha técnica e custo/food cost | ✅ |
| Estoque (baixa/estorno, entradas, ajustes) | ✅ |
| Dashboard financeiro | ✅ |
| Gestão de usuários | ✅ |
| Fornecedores e compras | ✅ |
| Deploy em produção (Vercel + Render + Aiven MySQL) | ✅ |

---

## 🗺️ Próximos passos

1. **Documentação final** — DER do banco e ajustes finais do README.
