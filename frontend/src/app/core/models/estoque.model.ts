import { Status, UnidadeMedida } from './ingrediente.model';

/** Tipos de movimento de estoque (bloco 6/8). */
export type TipoMovimentacao = 'ENTRADA' | 'SAIDA' | 'ESTORNO';
export type MotivoMovimentacao =
  | 'COMPRA' | 'VENDA' | 'DESPERDICIO' | 'VENCIMENTO' | 'AJUSTE' | 'ESTORNO' | 'QUEBRA' | 'USO_INTERNO';

/** Linha da tela de estoque: saldo atual derivado dos movimentos. */
export interface EstoqueItem {
  ingredienteId: number;
  nome: string;
  sku: string;
  unidade: UnidadeMedida;
  saldo: number;
  estoqueMinimo: number;
  abaixoMinimo: boolean;
  custoUnitario: number;
  status: Status;
}

/** Criar/editar um ingrediente. */
export interface IngredientePayload {
  nome: string;
  sku: string;
  unidadePadrao: UnidadeMedida;
  estoqueMinimo: number;
  custoUnitario: number;
  status: Status;
}

/** Lançamento manual de estoque. */
export interface MovimentacaoPayload {
  tipo: TipoMovimentacao;
  motivo: MotivoMovimentacao;
  quantidade: number;
  custoUnitario?: number | null;
}
