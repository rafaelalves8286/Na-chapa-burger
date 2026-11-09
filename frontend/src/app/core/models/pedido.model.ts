export type StatusPedido =
  | 'RECEBIDO'
  | 'CONFIRMADO'
  | 'EM_PREPARO'
  | 'PRONTO'
  | 'SAIU_ENTREGA'
  | 'FINALIZADO'
  | 'CANCELADO';

/** Ordem do ciclo normal (RF-016) — usada na timeline do cliente (RF-007). */
export const CICLO_STATUS: StatusPedido[] = [
  'RECEBIDO',
  'CONFIRMADO',
  'EM_PREPARO',
  'PRONTO',
  'SAIU_ENTREGA',
  'FINALIZADO',
];

export const ROTULO_STATUS: Record<StatusPedido, string> = {
  RECEBIDO: 'Recebido',
  CONFIRMADO: 'Confirmado',
  EM_PREPARO: 'Em preparo',
  PRONTO: 'Pronto',
  SAIU_ENTREGA: 'Saiu para entrega',
  FINALIZADO: 'Entregue',
  CANCELADO: 'Cancelado',
};

/** Item do carrinho (fica só no navegador: localStorage). */
export interface ItemCarrinho {
  pratoId: number;
  nome: string;
  precoUnitario: number;
  fotoUrl?: string | null;
  categoriaNome: string;
  quantidade: number;
  observacoes: string;
}

/** Corpo do POST /api/pedidos. O preço NÃO vai: o back busca no banco. */
export interface CriarPedidoRequest {
  enderecoEntrega: string;
  observacoes?: string;
  itens: { pratoId: number; quantidade: number; observacoes?: string }[];
}

/** Tabela `pedido_item`. */
export interface ItemPedido {
  pratoId: number;
  pratoNome: string;
  quantidade: number;
  precoUnitario: number;
  observacoes?: string;
}

/** Tabela `pedido`. */
export interface Pedido {
  id: number;
  status: StatusPedido;
  valorTotal: number;
  enderecoEntrega: string;
  observacoes?: string;
  motivoCancelamento?: string;
  clienteNome?: string;
  createdAt: string; // ISO 8601
  updatedAt: string;
  itens: ItemPedido[];
}

/** GET /api/pedidos/{id}/status */
export interface StatusPedidoResponse {
  id: number;
  status: StatusPedido;
  updatedAt: string;
}
