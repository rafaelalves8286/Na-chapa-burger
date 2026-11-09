-- V4 · Remove a escolha de sabor do Brownie (fica fixo, "de creme"); só o refrigerante mantém sabor.
UPDATE prato SET sabores = NULL WHERE nome = 'Brownie com Sorvete';
