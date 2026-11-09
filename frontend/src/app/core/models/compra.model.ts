/** Ciclo de uma compra. */
export type StatusCompra = 'RASCUNHO' | 'ENVIADO' | 'RECEBIDO' | 'CANCELADO';

export interface CompraItem {
  ingredienteId: number;
  ingredienteNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}
export interface Compra {
  id: number;
  fornecedorId: number;
  fornecedorNome: string;
  status: StatusCompra;
  valorTotal: number;
  createdAt: string;
  itens: CompraItem[];
}
export interface CompraItemPayload {
  ingredienteId: number;
  quantidade: number;
  precoUnitario: number;
}
export interface CompraPayload {
  fornecedorId: number;
  itens: CompraItemPayload[];
}
