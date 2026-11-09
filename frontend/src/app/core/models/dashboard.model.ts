/** Painel financeiro do admin (bloco 9). */
export interface VendaDia {
  data: string; // ISO yyyy-MM-dd
  total: number;
  pedidos: number;
}
export interface ItemVendido {
  prato: string;
  quantidade: number;
  total: number;
}
export interface DashboardResumo {
  dias: number;
  desde: string;
  faturamento: number;
  pedidos: number;
  ticketMedio: number;
  cmv: number;
  lucroBruto: number;
  margemPercent: number;
  vendasPorDia: VendaDia[];
  topItens: ItemVendido[];
}
