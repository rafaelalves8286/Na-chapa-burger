-- =====================================================================
-- V6 · Estoque inicial (bloco 6) · Na Chapa Burger
-- Uma ENTRADA (motivo COMPRA) por ingrediente, feita pelo admin (usuario 1),
-- para que haja saldo a ser consumido quando os pedidos forem confirmados.
-- O saldo de cada ingrediente é a soma dos movimentos (não há coluna de saldo).
-- =====================================================================

INSERT INTO estoque_movimentacao (ingrediente_id, tipo, quantidade, motivo, usuario_id) VALUES
(1, 'ENTRADA', 20000, 'COMPRA', 1),
(2, 'ENTRADA', 20000, 'COMPRA', 1),
(3, 'ENTRADA', 20000, 'COMPRA', 1),
(4, 'ENTRADA', 20000, 'COMPRA', 1),
(5, 'ENTRADA', 20000, 'COMPRA', 1),
(6, 'ENTRADA', 20000, 'COMPRA', 1),
(7, 'ENTRADA', 20000, 'COMPRA', 1),
(8, 'ENTRADA', 20000, 'COMPRA', 1),
(9, 'ENTRADA', 20000, 'COMPRA', 1),
(10, 'ENTRADA', 20000, 'COMPRA', 1),
(11, 'ENTRADA', 20000, 'COMPRA', 1),
(12, 'ENTRADA', 20000, 'COMPRA', 1),
(13, 'ENTRADA', 20000, 'COMPRA', 1),
(14, 'ENTRADA', 20000, 'COMPRA', 1),
(15, 'ENTRADA', 20000, 'COMPRA', 1),
(16, 'ENTRADA', 20000, 'COMPRA', 1),
(17, 'ENTRADA', 20000, 'COMPRA', 1),
(18, 'ENTRADA', 20000, 'COMPRA', 1),
(19, 'ENTRADA', 20000, 'COMPRA', 1),
(20, 'ENTRADA', 20000, 'COMPRA', 1),
(21, 'ENTRADA', 20000, 'COMPRA', 1),
(22, 'ENTRADA', 20000, 'COMPRA', 1),
(23, 'ENTRADA', 20000, 'COMPRA', 1),
(24, 'ENTRADA', 20000, 'COMPRA', 1),
(25, 'ENTRADA', 20000, 'COMPRA', 1),
(26, 'ENTRADA', 20000, 'COMPRA', 1),
(27, 'ENTRADA', 20000, 'COMPRA', 1),
(28, 'ENTRADA', 20000, 'COMPRA', 1),
(29, 'ENTRADA', 20000, 'COMPRA', 1),
(30, 'ENTRADA', 20000, 'COMPRA', 1);
