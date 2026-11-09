# CONTEXTO DO PROJETO (cole este arquivo ao abrir uma conversa nova com o Claude)

**Projeto:** Comanda Digital — trabalho final UNASP SP (SRS v3.2). Entrega individual em **09/12/2026**: repositório + README com URLs + vídeo de 5 min.
**Tema escolhido:** "Na Chapa Burger", dark kitchen de hambúrguer. Categorias: Burgers, Acompanhamentos, Bebidas, Sobremesas.
**Stack:** Angular (standalone, signals, Material) + Spring Boot 3.5 / Java 17 (compila em 17, roda no JDK instalado) / Maven (mvnw) + **MySQL 8** (professor pediu MySQL; local 8.0.46) + Flyway. Deploy: Vercel (front), Render (back), MySQL em nuvem a definir (Aiven/Railway/Clever Cloud — conferir plano gratuito).
**Monorepo:** `frontend/` e `backend/`.
**Pontuação:** bloco de funcionalidade só pontua se TODOS os requisitos ALTA do bloco estiverem completos e funcionando no sistema publicado.

## Decisões tomadas
- Angular 22 (convenção nova: arquivos `cardapio.ts` com classe `Cardapio`, sem sufixo `.component`), templates inline, estado com `signal`.
- **Modo mock:** `environment.useMock` (true por enquanto). Cada service tem 2 ramos: `mockApi` (dados falsos em `core/mock/`) e `HttpClient` real. Trocar para o back = `useMock: false`.
- JWT: o role vem no payload (`role`, `exp`); `AuthService` decodifica. Sessão em localStorage (`bb_token`, `bb_usuario`). Carrinho em `bb_carrinho`.
- Login único para todos os perfis; após login, perfis internos vão para `/admin`, cliente volta para `returnUrl`.
- Fontes/ícones self-hosted via npm (sem CDN).
- Menu do admin filtrado por perfil em `layouts/admin-layout`; novos módulos = item no menu + rota filha em `app.routes.ts`.

## Back-end (pasta `backend/`) — escrito, AINDA NÃO compilado/testado pelo Claude (sem acesso ao Maven Central no ambiente dele)
- Pacote base `com.comanda.api` (controller, service, repository, model, dto, config, exception, security).
- Flyway: `V1__create_tables.sql` (13 tabelas do SRS seção 6) e `V2__seed_data.sql` (admin/gerente/cozinheiro com senha `senha123`, 4 categorias, 30 ingredientes, 9 pratos ATIVOS com ficha técnica).
- Pronto: `POST /api/auth/login`, `POST /api/auth/register` (409 e-mail duplicado), `GET /api/cardapio`, `/api/cardapio/{id}`, `/api/cardapio/categorias`, `GET /api/health`, Swagger em `/swagger-ui.html`, JWT 8h (claims `sub`=id, `role`), `@EnableMethodSecurity`, CORS por env, `ControllerAdvice` (erro = `{status,message,timestamp}`), `PageResponse` (content,totalElements,totalPages,number,size).
- Config só por variável de ambiente ou `backend/.env` (gitignored): `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET` (obrigatórios), `SPRING_DATASOURCE_URL`/`USERNAME`, `CORS_ALLOWED_ORIGINS`. `ddl-auto=none` (Flyway manda).
- **Pedidos do cliente PRONTOS no back** (bloco 2): `POST /api/pedidos` (CLIENTE; total calculado no back; só pratos ATIVOS; 422 se indisponível), `GET /api/pedidos/meus` (paginado), `GET /api/pedidos/{id}`, `GET /api/pedidos/{id}/status`. Entidades Pedido/PedidoItem, StatusPedido enum. Baixa de estoque NÃO acontece na criação (fica pra confirmação da cozinha, bloco 6).
- Fix aplicado: SecurityConfig usa `cors(Customizer.withDefaults())` (evita conflito de 2 beans de CORS).
- **Front ligado no back real**: `useMock: false` em environment.ts. Para voltar aos dados falsos, `useMock: true`.
- **Bloco 5 (pedidos e cozinha) PRONTO:**
  - Back: `GET /api/admin/pedidos?status=&page=&size=` (ADM/GER/COZ), `PATCH /api/admin/pedidos/{id}/status` (ADM/GER/COZ, só avança 1 passo no ciclo, 422 se inválido), `PATCH /api/admin/pedidos/{id}/cancelar` (ADM/GER, com motivo). `StatusPedido.proximo()/encerrado()`. `PedidoResponse` agora tem `clienteNome`.
  - Front: tela `features/admin/pedidos-cozinha` (quadro kanban por status, atualiza a cada 10s, botões de avançar e cancelar inline). Rota `/admin/pedidos`. Menu do admin: "Cozinha" (ADM/GER/COZ) e "Dashboard" (ADM/GER). Cozinheiro cai direto em `/admin/pedidos` no login (auth.rotaInicial).
- Próximo: blocos 3 (CRUD cardápio) e 4 (ficha/custos) p/ o gerente; depois 6 (baixa de estoque na confirmação), 7, 8, 9. E a parte de usuários (só admin).

## O que já está pronto (front, em mock)
- Blocos 1 e 2 (RF-001 a RF-008) e as partes de front do bloco 10 (RF-040 a RF-043: guards, interceptor, perfis).
- Rotas: `/` cardápio, `/prato/:id`, `/carrinho`, `/login`, `/cadastro`, `/checkout`*, `/pedido/:id`*, `/meus-pedidos`*, `/admin` (placeholder)**. (*CLIENTE, **ADMIN/GERENTE/COZINHEIRO)
- Models em `core/models` espelham as tabelas do SRS (seção 6).

## Endpoints que o back precisa ter (além dos do SRS seção 7)
- `GET /api/cardapio/categorias` (público) — filtro do cardápio.
- `GET /api/pedidos/{id}` (CLIENTE, só o dono) — detalhe na tela de acompanhamento.
- `POST /api/auth/register` e `/login` devolvem `{ token, usuario }` (usuario sem senha).
- Listagens devolvem `Page<T>` do Spring (`content, totalElements, totalPages, number, size`); erros: `{ status, message, timestamp }`.
- `POST /api/pedidos` recebe `{ enderecoEntrega, observacoes?, itens: [{ pratoId, quantidade, observacoes? }] }` (preço NÃO vem do front) e responde 422 com mensagem se faltar estoque.

## Próximos passos
1. Rodar o back local (`mvnw`), corrigir erros de compilação se houver, testar no Swagger.
2. Criar repositório no GitHub e fazer o 1º commit.
3. Ligar o front ao back (`useMock: false`) e testar blocos 1, 2 e 10 de ponta a ponta.
4. Deploy "vazio" (front Vercel + back Render + MySQL em nuvem) já na 1ª semana.
5. Blocos 3 a 9 (admin): front e back de cada bloco juntos.

## Design / identidade visual (aplicado no front do cliente)
- Paleta: **#101010** (fundo), **#ffffff** (texto), **#c8ff00** (verde-limão, destaque). Tema escuro.
- Material: tema dark + palette `chartreuse`. Tokens antigos `--bb-*` remapeados para a paleta nova em `styles.scss` (por isso todas as telas herdaram o tema).
- Botão de destaque: classe `.btn-ember` = fundo lime com texto #101010 (contraste correto).
- Logo: `frontend/public/logo-nachapa.png` (fundo preto removido, usada no header, hero, rodapé e menu do admin).
- Animações: **removidas a pedido do usuário**. Não há GSAP, ScrollTrigger nem anime.js no projeto (desinstalados do package.json). Conteúdo é estático e sempre visível.
- Home (`cardapio.ts`) agora tem hero + seção "Sobre" (feito com amor, alta qualidade, servir bem) + cardápio.
- Obs.: "Code Eagle / 21st.dev" não foi usado (componentes React; projeto é Angular).

## Extras pedidos pelo usuário (feitos)
- **Sabores:** coluna `sabores` no prato (migration V3), lista separada por vírgula. Seed: Refrigerante Lata (Cola,Guaraná,Limão) e Brownie com Sorvete (Creme,Chocolate,Morango). Na tela do prato o cliente escolhe (radio); a escolha vai no campo de observação do item (ex.: 'Sabor: Guaraná — sem gelo'). `PratoResponse`/model do front têm `sabores`.
- **Detalhe do pedido na cozinha:** modal `PedidoDetalheDialog` (botão info no cartão) com a ficha completa do pedido.
- Perfis internos (ADMIN/GERENTE/COZINHEIRO) não fazem pedidos no front (aviso); back já bloqueia (endpoints CLIENTE). Rodapé sem 'Dark kitchen'.

## Bloco 3 (CRUD cardápio) PRONTO
- Back: entidades Ingrediente, FichaTecnica, FichaTecnicaItem, UnidadeMedida (enum G/ML/UN/KG/L) + repos. CategoriaAdminService/Controller (/api/admin/categorias GET,POST,PUT,DELETE soft), PratoAdminService/Controller (/api/admin/pratos GET paginado,POST,PUT,PATCH /{id}/status,DELETE soft). IngredienteController (GET /api/admin/ingredientes, ativos — p/ a ficha). Todos @PreAuthorize ADMIN/GERENTE.
- RN01 no PratoAdminService: só ativa prato com ficha (countByFichaTecnica_Prato_Id >= 1), senão 422. Prato nasce INATIVO.
- Front: AdminCardapioService; tela features/admin/cardapio-admin (abas Pratos/Categorias, tabelas, toggle status, dialogs de form). Rota /admin/cardapio; menu "Cardápio" (ADMIN/GERENTE).
- Sem migration nova no bloco 3 (entidades mapeiam tabelas do V1). Próximo: Bloco 4 (ficha técnica + custo/food cost) usando essas entidades.

## Bloco 4 (ficha técnica + custo/food cost) PRONTO
- Back: DTOs FichaItemRequest (RN08 fator >=1.0 via @DecimalMin), FichaRequest (rendimento >=1, itens @NotEmpty), FichaItemResponse (subtotal = qtd×fator×custoUnit), FichaResponse (ficha + custo/foodCost/cor/alerta/temFicha), CustoResponse. FichaTecnicaService: buscar(pratoId) devolve ficha ou ficha vazia; salvar(pratoId) upsert substituindo itens (valida ingrediente ativo); calcular(pratoId) só custo.
- Fórmulas no service (RF-012/013): custo = Σ(qtd×fator×custo_unitario)/rendimento (BigDecimal scale 2 HALF_UP); foodCost% = custo/preco×100; cor VERDE(<=30) AMARELO(<=35) VERMELHO(>35); alerta = foodCost>35 (RN02).
- FichaTecnicaController @RequestMapping /api/admin/pratos/{pratoId}: GET /ficha, PUT /ficha, GET /custo. @PreAuthorize ADMIN/GERENTE.
- Sem migration nova (usa tabelas V1; fichas já semeadas no V2).
- Front: models ficha.model.ts (Ficha, FichaItem, FichaPayload, Custo, CorFoodCost). admin-cardapio.service: buscarFicha/salvarFicha/calcularCusto. ficha-dialog.ts: editor com FormArray de ingredientes (select+qtd+unidade+fator), subtotal por linha, painel de custo AO VIVO (mesma fórmula) com cor e aviso RN02. Botão "Ficha" (receipt_long) em cada prato no cardapio-admin.
- Testado por Playwright: abre ficha do Chapa Clássico (food cost 37,3% vermelho + aviso), muda rendimento → recalcula ao vivo (verde). ng build OK, tree-sitter OK.
- Próximo: Bloco 6 (pedido→baixa de estoque + estorno), ou Bloco 9 (dashboard financeiro do admin). Deploy ainda pendente.

## Bloco 6 (pedido → estoque: baixa + estorno) PRONTO
- Saldo de estoque é DERIVADO da tabela estoque_movimentacao (não há coluna de saldo). ENTRADA/ESTORNO somam, SAIDA subtrai.
- Novos: enums TipoMovimentacao (ENTRADA/SAIDA/ESTORNO) e MotivoMovimentacao (COMPRA/VENDA/ESTORNO/...). Entidade EstoqueMovimentacao (mapeia estoque_movimentacao; usuario_id e pedido_id/pedido_compra_id como Long simples). EstoqueMovimentacaoRepository (existsByPedidoIdAndTipo, findByPedidoIdAndTipo, saldoDoIngrediente, saldos() group-by). EstoqueService: baixarPorPedido (idempotente — não repete se já há SAIDA), estornarPorPedido (só se há SAIDA e não há ESTORNO), listarSaldos, saldo.
- Consumo por ingrediente = qtd_pedido × qtd_ficha × fator / rendimento (scale 3). Prato sem ficha não movimenta.
- Hook no PedidoAdminService: mudarStatus(...,usuarioId) dá baixa quando vai p/ CONFIRMADO; cancelar(...,usuarioId) estorna (no-op se nada consumido). PedidoAdminController passa @AuthenticationPrincipal UsuarioLogado.id().
- Endpoint de leitura: GET /api/admin/estoque (EstoqueController) -> EstoqueItemResponse (nome, sku, unidade, saldo, estoqueMinimo, abaixoMinimo, custoUnitario). @PreAuthorize ADMIN/GERENTE. Base para a tela do bloco 8.
- Migration V6__seed_estoque_inicial.sql: ENTRADA/COMPRA de 20000 por ingrediente (usuario 1), para haver saldo. => roda ao reiniciar o back (Flyway aplica V6).
- SEM mudança no front neste bloco. Conferência via Swagger: GET /api/admin/estoque antes/depois de confirmar um pedido.
- Próximo: Bloco 8 (tela de estoque + entradas/ajustes manuais) consumindo GET /api/admin/estoque; depois 7 (fornecedores/compras) e 9 (dashboard financeiro).

## Bloco 8 (tela de estoque) — PARCIAL (leitura) pronto
- Front novo: models/estoque.model.ts (EstoqueItem), services/admin-estoque.service.ts (GET /admin/estoque), features/admin/estoque/estoque.ts (tabela saldo/mínimo/custo/situação, faixa de alerta, linhas abaixo do mínimo destacadas + chip "Repor"). Rota /admin/estoque (ADMIN/GERENTE) e item "Estoque" (inventory_2) no admin-layout.
- Consome o endpoint do bloco 6. Permite VER o saldo cair ao confirmar pedido e voltar ao cancelar, sem Swagger.
- FALTA do bloco 8 (próximo): lançar entradas/ajustes manuais de estoque pela tela (POST movimentação). Hoje é só leitura.

## Bloco 8 COMPLETO (CRUD ingrediente + movimentação manual)
- Back: IngredienteRequest, MudarStatusIngredienteRequest, MovimentacaoRequest DTOs. IngredienteService (criar/atualizar/mudarStatus/listarTodos; SKU único). IngredienteController estendido: GET (ativos p/ ficha), GET /todos, POST, PUT /{id}, PATCH /{id}/status. EstoqueService.registrarMovimentacao (ENTRADA/SAIDA manual; bloqueia SAIDA se saldo insuficiente; ESTORNO só automático). EstoqueController POST /{ingredienteId}/movimentacoes. EstoqueItemResponse ganhou campo status.
- Front: estoque.model (TipoMovimentacao, MotivoMovimentacao, IngredientePayload, MovimentacaoPayload, status em EstoqueItem). ingrediente.model agora exporta type Status. admin-estoque.service: movimentar, criar/atualizar/mudarStatusIngrediente. Diálogos: ingrediente-form-dialog (CRUD) e movimentacao-dialog (entrada/baixa com saldo-após ao vivo, motivos por tipo). estoque.ts: botão "Novo ingrediente", ações por linha (movimentar swap_vert / editar), inativos esmaecidos com tag.
- Testado via Playwright (lista, movimentação entrada com saldo após 62, edição). ng build OK, tree-sitter OK. SEM migration nova.
- Bloco 8 agora é CRUD+movimentação completos. Falta geral: bloco 7 (fornecedores/compras), bloco 9 (dashboard financeiro), usuários CRUD, deploy.

## Bloco 9 COMPLETO (dashboard financeiro do admin)
- Back: DTOs DashboardResponse, VendaDiaResponse, ItemVendidoResponse. DashboardService.resumo(dias) calcula faturamento+pedidos (status<>CANCELADO no período), CMV (soma SAIDA/VENDA de estoque_movimentacao), ticket médio, lucro bruto, margem%, vendas por dia (preenche dias sem venda com 0) e top 8 itens. Queries em PedidoRepository (resumoVendas, vendasPorDia com cast date), PedidoItemRepository NOVO (itensMaisVendidos), EstoqueMovimentacaoRepository (cmv). Helpers de tipo defensivos (numL/numBd/asDate) p/ o que o Hibernate devolve. DashboardController GET /api/admin/dashboard?dias=30, @PreAuthorize ADMIN/GERENTE.
- Front: dashboard.model (DashboardResumo/VendaDia/ItemVendido), admin-dashboard.service, dashboard.ts reescrito (era placeholder): seletor 7/30/90 dias, 4 KPIs, gráfico de barras em CSS (sem lib), ranking com barras. Testado via Playwright (ADMIN). ng build OK, tree-sitter OK. SEM migration.
- Restante do projeto: bloco 7 (fornecedores/compras), CRUD usuários (RF-041), deploy + README + vídeo.

## CRUD de usuários (RF-041) PRONTO
- Back: UsuarioAdminRequest (senha opcional; obrigatória na criação via service), UsuarioAdminService (listar/criar/atualizar/mudarStatus; RN10 email único; bloqueia o admin logado de mudar o próprio perfil ou se inativar), UsuarioAdminController /api/admin/usuarios @PreAuthorize ADMIN (só admin). Reusa MudarStatusIngredienteRequest p/ o PATCH /status. UsuarioResponse já existia (sem senha).
- Front: usuario.model ganhou UsuarioAdminPayload. admin-usuario.service (listar/criar/atualizar/mudarStatus). usuario-form-dialog (nome,email,perfil,telefone,senha opc,endereco,ativo; senha obrigatória só na criação). usuarios.ts (tabela com selo "você", perfil admin destacado, inativo esmaecido, toggle da própria conta desabilitado). Rota /admin/usuarios (ADMIN) + item "Usuários" (group) no menu (ADMIN).
- Testado via Playwright (lista + edição). ng build OK, tree-sitter OK. SEM migration.
- Restante: bloco 7 (fornecedores/compras); deploy + README + vídeo.

## Bloco 7 COMPLETO (fornecedores e compras)
- Back: entidades Fornecedor, PedidoCompra, PedidoCompraItem, enum StatusCompra (RASCUNHO/ENVIADO/RECEBIDO/CANCELADO). Repos FornecedorRepository, PedidoCompraRepository (@EntityGraph). DTOs Fornecedor(Request/Response), Compra(Request/Item/Response). FornecedorService (CRUD, CNPJ único). CompraService: criar (rascunho, calcula total), receber (gera ENTRADA/COMPRA no estoque ligada ao pedido_compra_id + atualiza custoUnitario do ingrediente), cancelar (só se não recebida). Controllers FornecedorController /api/admin/fornecedores e CompraController /api/admin/compras (ADMIN/GERENTE). Reusa MudarStatusIngredienteRequest p/ status do fornecedor.
- Migration V7__seed_fornecedores.sql: 4 fornecedores de exemplo.
- Front: models fornecedor/compra, admin-compras.service. Diálogos fornecedor-form-dialog e compra-form-dialog (FormArray com total ao vivo). compras.ts com abas Compras/Fornecedores, status coloridos, ações receber/cancelar só em não-recebidas. Rota /admin/compras (ADMIN/GERENTE) + item "Compras" (local_shipping) no menu.
- Testado via Playwright (abas + nova compra). ng build OK, tree-sitter OK.
- FUNCIONALIDADES 100% COMPLETAS. Falta só: DEPLOY (back+front+banco na nuvem, URLs no README) + vídeo.
