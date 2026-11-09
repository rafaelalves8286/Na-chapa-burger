-- V3 · Sabores opcionais do prato (ex.: refrigerante, sorvete).
-- Lista separada por vírgula; NULL = prato sem escolha de sabor.
ALTER TABLE prato ADD COLUMN sabores VARCHAR(255) NULL AFTER foto_url;

UPDATE prato SET sabores = 'Cola,Guaraná,Limão'          WHERE nome = 'Refrigerante Lata';
UPDATE prato SET sabores = 'Creme,Chocolate,Morango'     WHERE nome = 'Brownie com Sorvete';
