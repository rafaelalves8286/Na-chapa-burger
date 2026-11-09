export type UnidadeMedida = 'G' | 'ML' | 'UN' | 'KG' | 'L';
export type Status = 'ATIVO' | 'INATIVO';

/** Tabela `ingrediente`. */
export interface Ingrediente {
  id: number;
  nome: string;
  sku: string;
  unidadePadrao: UnidadeMedida;
  estoqueMinimo: number;
  custoUnitario: number;
  status: Status;
}
