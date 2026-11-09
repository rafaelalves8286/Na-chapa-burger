import { Categoria, Prato, Usuario } from '../models';

/** Dados de exemplo da "Na Chapa Burger". No back real, vêm do seed do Flyway (V2). */
export const MOCK_CATEGORIAS: Categoria[] = [
  { id: 1, nome: 'Burgers', descricao: 'Nossos hambúrgueres artesanais', ordem: 1, status: 'ATIVO' },
  { id: 2, nome: 'Acompanhamentos', descricao: 'Para dividir (ou não)', ordem: 2, status: 'ATIVO' },
  { id: 3, nome: 'Bebidas', descricao: 'Geladas', ordem: 3, status: 'ATIVO' },
  { id: 4, nome: 'Sobremesas', descricao: 'Para fechar bem', ordem: 4, status: 'ATIVO' },
];

const base = { fotoUrl: null, status: 'ATIVO' as const };

export const MOCK_PRATOS: Prato[] = [
  {
    ...base, id: 1, categoriaId: 1, categoriaNome: 'Burgers',
    nome: 'Chapa Clássico',
    descricao: 'Blend bovino de 180 g na chapa, queijo cheddar, alface, tomate e o nosso molho especial, num pão brioche macio.',
    precoVenda: 39.9, tempoPreparoMin: 20,
  },
  {
    ...base, id: 2, categoriaId: 1, categoriaNome: 'Burgers',
    nome: 'Duplo Bacon',
    descricao: 'Dois blends de 100 g, muito bacon crocante, cheddar derretido e maionese defumada.',
    precoVenda: 46.9, tempoPreparoMin: 25,
  },
  {
    ...base, id: 3, categoriaId: 1, categoriaNome: 'Burgers',
    nome: 'Cheddar Melt',
    descricao: 'Blend de 180 g, creme de cheddar, cebola caramelizada e pão brioche selado na manteiga.',
    precoVenda: 42.9, tempoPreparoMin: 22,
  },
  {
    ...base, id: 4, categoriaId: 1, categoriaNome: 'Burgers',
    nome: 'Veggie Grill',
    descricao: 'Hambúrguer de grão-de-bico e beterraba, rúcula, tomate seco e maionese de ervas.',
    precoVenda: 36.9, tempoPreparoMin: 20,
  },
  {
    ...base, id: 5, categoriaId: 2, categoriaNome: 'Acompanhamentos',
    nome: 'Batata Rústica',
    descricao: 'Batatas com casca, alho e alecrim, bem douradas. Acompanha molho da casa.',
    precoVenda: 18.9, tempoPreparoMin: 12,
  },
  {
    ...base, id: 6, categoriaId: 2, categoriaNome: 'Acompanhamentos',
    nome: 'Anéis de Cebola',
    descricao: 'Cebola empanada em panko, sequinha e crocante, com molho barbecue.',
    precoVenda: 21.9, tempoPreparoMin: 12,
  },
  {
    ...base, id: 7, categoriaId: 3, categoriaNome: 'Bebidas',
    nome: 'Refrigerante Lata',
    descricao: 'Lata 350 ml: cola, guaraná ou limão.',
    sabores: 'Cola,Guaraná,Limão',
    precoVenda: 7, tempoPreparoMin: 2,
  },
  {
    ...base, id: 8, categoriaId: 3, categoriaNome: 'Bebidas',
    nome: 'Limonada da Casa',
    descricao: 'Limão siciliano, hortelã e um toque de mel. 500 ml.',
    precoVenda: 12, tempoPreparoMin: 5,
  },
  {
    ...base, id: 9, categoriaId: 4, categoriaNome: 'Sobremesas',
    nome: 'Brownie com Sorvete',
    descricao: 'Brownie de chocolate meio amargo, ainda quente, com bola de sorvete de creme.',
    precoVenda: 19.9, tempoPreparoMin: 8,
  },
];

/** Usuários de teste (SÓ no modo mock). A senha de todos é "senha123". */
export interface MockUsuario extends Usuario {
  senha: string;
}

export const MOCK_USUARIOS_INICIAIS: MockUsuario[] = [
  { id: 1, nome: 'Administrador', email: 'admin@email.com', senha: 'senha123', perfil: 'ADMIN', status: 'ATIVO' },
  { id: 2, nome: 'Gerente Teste', email: 'gerente@email.com', senha: 'senha123', perfil: 'GERENTE', status: 'ATIVO' },
  { id: 3, nome: 'Cozinheiro Teste', email: 'cozinheiro@email.com', senha: 'senha123', perfil: 'COZINHEIRO', status: 'ATIVO' },
];
