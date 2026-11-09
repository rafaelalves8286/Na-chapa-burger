-- =====================================================================
-- V2 · Dados iniciais (seed) · Na Chapa Burger
-- Login do admin: admin@email.com / senha123  (hash BCrypt, nunca a senha pura)
-- =====================================================================

INSERT INTO usuario (nome, email, senha_hash, perfil, telefone, endereco, status) VALUES
('Administrador', 'admin@email.com', '$2a$10$PfbY1bEJ4y40BleitmfNjOLpNpwQ7.5FZf8d.vfr46khujiOIRu8i', 'ADMIN', NULL, NULL, 'ATIVO'),
('Gerente de Operações', 'gerente@email.com', '$2a$10$PfbY1bEJ4y40BleitmfNjOLpNpwQ7.5FZf8d.vfr46khujiOIRu8i', 'GERENTE', NULL, NULL, 'ATIVO'),
('Cozinheiro', 'cozinheiro@email.com', '$2a$10$PfbY1bEJ4y40BleitmfNjOLpNpwQ7.5FZf8d.vfr46khujiOIRu8i', 'COZINHEIRO', NULL, NULL, 'ATIVO');

INSERT INTO categoria (id, nome, descricao, ordem, status) VALUES
(1, 'Burgers', 'Nossos hambúrgueres artesanais, feitos na chapa', 1, 'ATIVO'),
(2, 'Acompanhamentos', 'Para dividir (ou não)', 2, 'ATIVO'),
(3, 'Bebidas', 'Geladas', 3, 'ATIVO'),
(4, 'Sobremesas', 'Para fechar bem', 4, 'ATIVO');

INSERT INTO ingrediente (id, nome, sku, unidade_padrao, estoque_minimo, custo_unitario, status) VALUES
(1, 'Blend bovino', 'BLEND-BOV', 'G', 5000, 0.0450, 'ATIVO'),
(2, 'Pão brioche', 'PAO-BRI', 'UN', 30, 2.8000, 'ATIVO'),
(3, 'Queijo cheddar', 'QJ-CHED', 'G', 2000, 0.0650, 'ATIVO'),
(4, 'Alface', 'ALFACE', 'G', 1000, 0.0120, 'ATIVO'),
(5, 'Tomate', 'TOMATE', 'G', 1500, 0.0080, 'ATIVO'),
(6, 'Molho especial', 'MOLHO-ESP', 'ML', 1500, 0.0320, 'ATIVO'),
(7, 'Bacon', 'BACON', 'G', 1500, 0.0480, 'ATIVO'),
(8, 'Cebola', 'CEBOLA', 'G', 2000, 0.0060, 'ATIVO'),
(9, 'Creme de cheddar', 'CREME-CHED', 'G', 1000, 0.0420, 'ATIVO'),
(10, 'Maionese defumada', 'MAIO-DEF', 'ML', 1000, 0.0250, 'ATIVO'),
(11, 'Hambúrguer de grão-de-bico', 'HAMB-VEG', 'UN', 20, 4.2000, 'ATIVO'),
(12, 'Rúcula', 'RUCULA', 'G', 500, 0.0150, 'ATIVO'),
(13, 'Tomate seco', 'TOM-SECO', 'G', 500, 0.0450, 'ATIVO'),
(14, 'Maionese de ervas', 'MAIO-ERV', 'ML', 800, 0.0260, 'ATIVO'),
(15, 'Batata', 'BATATA', 'G', 8000, 0.0050, 'ATIVO'),
(16, 'Óleo de fritura', 'OLEO', 'ML', 3000, 0.0090, 'ATIVO'),
(17, 'Tempero da casa', 'TEMPERO', 'G', 500, 0.0300, 'ATIVO'),
(18, 'Molho barbecue', 'MOLHO-BBQ', 'ML', 1000, 0.0220, 'ATIVO'),
(19, 'Farinha panko', 'PANKO', 'G', 1000, 0.0200, 'ATIVO'),
(20, 'Refrigerante lata 350 ml', 'REFRI-LATA', 'UN', 48, 2.6000, 'ATIVO'),
(21, 'Limão siciliano', 'LIMAO', 'G', 1500, 0.0120, 'ATIVO'),
(22, 'Hortelã', 'HORTELA', 'G', 200, 0.0400, 'ATIVO'),
(23, 'Mel', 'MEL', 'ML', 500, 0.0350, 'ATIVO'),
(24, 'Açúcar', 'ACUCAR', 'G', 3000, 0.0035, 'ATIVO'),
(25, 'Água filtrada', 'AGUA', 'ML', 20000, 0.0005, 'ATIVO'),
(26, 'Chocolate meio amargo', 'CHOC-MA', 'G', 2000, 0.0420, 'ATIVO'),
(27, 'Manteiga', 'MANTEIGA', 'G', 1500, 0.0380, 'ATIVO'),
(28, 'Ovo', 'OVO', 'UN', 60, 0.9000, 'ATIVO'),
(29, 'Farinha de trigo', 'FARINHA', 'G', 3000, 0.0050, 'ATIVO'),
(30, 'Sorvete de creme', 'SORVETE', 'ML', 3000, 0.0180, 'ATIVO');

-- Pratos entram ATIVOS porque cada um tem ficha técnica com ingredientes (RN01).
INSERT INTO prato (id, categoria_id, nome, descricao, foto_url, preco_venda, tempo_preparo_min, status) VALUES
(1, 1, 'Chapa Clássico', 'Blend bovino de 180 g selado na chapa, queijo cheddar, alface, tomate e o nosso molho especial, num pão brioche macio.', NULL, 39.90, 20, 'ATIVO'),
(2, 1, 'Duplo Bacon', 'Dois blends de 100 g, muito bacon crocante, cheddar derretido e maionese defumada.', NULL, 46.90, 25, 'ATIVO'),
(3, 1, 'Cheddar Melt', 'Blend de 180 g, creme de cheddar, cebola caramelizada e pão brioche selado na manteiga.', NULL, 42.90, 22, 'ATIVO'),
(4, 1, 'Veggie Grill', 'Hambúrguer de grão-de-bico e beterraba, rúcula, tomate seco e maionese de ervas.', NULL, 36.90, 20, 'ATIVO'),
(5, 2, 'Batata Rústica', 'Batatas com casca, alho e alecrim, bem douradas. Acompanha molho da casa.', NULL, 18.90, 12, 'ATIVO'),
(6, 2, 'Anéis de Cebola', 'Cebola empanada em panko, sequinha e crocante, com molho barbecue.', NULL, 21.90, 12, 'ATIVO'),
(7, 3, 'Refrigerante Lata', 'Lata 350 ml: cola, guaraná ou limão.', NULL, 7.00, 2, 'ATIVO'),
(8, 3, 'Limonada da Casa', 'Limão siciliano, hortelã e um toque de mel. 500 ml.', NULL, 12.00, 5, 'ATIVO'),
(9, 4, 'Brownie com Sorvete', 'Brownie de chocolate meio amargo, ainda quente, com bola de sorvete de creme.', NULL, 19.90, 8, 'ATIVO');

INSERT INTO ficha_tecnica (id, prato_id, rendimento, modo_preparo) VALUES
(1, 1, 1, '1) Tostar o pão na chapa. 2) Selar o blend por 3 min de cada lado. 3) Derreter o cheddar sobre a carne. 4) Montar com alface, tomate e molho.'),
(2, 2, 1, '1) Fritar o bacon até ficar crocante. 2) Selar os dois blends na chapa. 3) Cobrir com cheddar. 4) Montar com bacon e maionese defumada.'),
(3, 3, 1, '1) Caramelizar a cebola na chapa. 2) Selar o blend. 3) Selar o pão na manteiga. 4) Montar com creme de cheddar e cebola.'),
(4, 4, 1, '1) Grelhar o hambúrguer vegetal na chapa. 2) Tostar o pão. 3) Montar com rúcula, tomate seco e maionese de ervas.'),
(5, 5, 1, '1) Cortar as batatas em palitos grossos. 2) Fritar até dourar. 3) Temperar e servir com molho especial.'),
(6, 6, 1, '1) Cortar a cebola em rodelas. 2) Empanar no panko. 3) Fritar até dourar. 4) Servir com molho barbecue.'),
(7, 7, 1, 'Servir gelado.'),
(8, 8, 1, '1) Bater o limão com água e açúcar. 2) Coar. 3) Adicionar mel e hortelã. 4) Servir com gelo.'),
(9, 9, 1, '1) Esquentar o brownie. 2) Servir com uma bola de sorvete por cima.');

INSERT INTO ficha_tecnica_item (ficha_tecnica_id, ingrediente_id, quantidade, unidade, fator_correcao) VALUES
(1, 1, 180, 'G', 1.00),
(1, 2, 1, 'UN', 1.00),
(1, 3, 40, 'G', 1.00),
(1, 4, 30, 'G', 1.40),
(1, 5, 50, 'G', 1.25),
(1, 6, 25, 'ML', 1.00),
(2, 1, 200, 'G', 1.00),
(2, 2, 1, 'UN', 1.00),
(2, 3, 40, 'G', 1.00),
(2, 7, 30, 'G', 1.00),
(2, 10, 20, 'ML', 1.00),
(3, 1, 180, 'G', 1.00),
(3, 2, 1, 'UN', 1.00),
(3, 9, 50, 'G', 1.00),
(3, 8, 40, 'G', 1.15),
(4, 11, 1, 'UN', 1.00),
(4, 2, 1, 'UN', 1.00),
(4, 12, 20, 'G', 1.20),
(4, 13, 20, 'G', 1.00),
(4, 14, 25, 'ML', 1.00),
(5, 15, 250, 'G', 1.15),
(5, 16, 60, 'ML', 1.00),
(5, 17, 5, 'G', 1.00),
(5, 6, 30, 'ML', 1.00),
(6, 8, 150, 'G', 1.20),
(6, 19, 40, 'G', 1.00),
(6, 16, 80, 'ML', 1.00),
(6, 18, 30, 'ML', 1.00),
(7, 20, 1, 'UN', 1.00),
(8, 21, 80, 'G', 1.30),
(8, 22, 5, 'G', 1.00),
(8, 23, 15, 'ML', 1.00),
(8, 24, 20, 'G', 1.00),
(8, 25, 400, 'ML', 1.00),
(9, 26, 60, 'G', 1.00),
(9, 27, 40, 'G', 1.00),
(9, 28, 1, 'UN', 1.00),
(9, 29, 40, 'G', 1.00),
(9, 24, 50, 'G', 1.00),
(9, 30, 80, 'ML', 1.00);
