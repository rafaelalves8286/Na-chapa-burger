export type StatusPrato = 'ATIVO' | 'INATIVO' | 'PAUSADO';

/** Tabela `categoria`. */
export interface Categoria {
  id: number;
  nome: string;
  descricao?: string;
  ordem: number;
  status: 'ATIVO' | 'INATIVO';
}

/** Prato como o cliente vê no cardápio público (GET /api/cardapio). */
export interface Prato {
  id: number;
  categoriaId: number;
  categoriaNome: string;
  nome: string;
  descricao: string;
  fotoUrl?: string | null;
  /** Sabores opcionais separados por vírgula (ex.: 'Cola,Guaraná,Limão'). */
  sabores?: string | null;
  precoVenda: number;
  tempoPreparoMin: number;
  status: StatusPrato;
}
