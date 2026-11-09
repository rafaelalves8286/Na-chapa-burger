import { UnidadeMedida } from './ingrediente.model';

/** Cor do food cost: VERDE (<=30%), AMARELO (31-35%), VERMELHO (>35%). */
export type CorFoodCost = 'VERDE' | 'AMARELO' | 'VERMELHO';

/** Um item da ficha técnica, com o subtotal já calculado pelo back. */
export interface FichaItem {
  ingredienteId: number;
  ingredienteNome: string;
  quantidade: number;
  unidade: UnidadeMedida;
  fatorCorrecao: number;
  custoUnitario: number;
  subtotal: number;
}

/** Ficha técnica completa de um prato (RF-011) + custo calculado (RF-012/RF-013). */
export interface Ficha {
  pratoId: number;
  pratoNome: string;
  precoVenda: number;
  rendimento: number;
  modoPreparo: string | null;
  itens: FichaItem[];
  custo: number;
  foodCostPercent: number;
  cor: CorFoodCost;
  alerta: boolean;
  temFicha: boolean;
}

/** Payload para salvar a ficha. */
export interface FichaItemPayload {
  ingredienteId: number;
  quantidade: number;
  unidade: UnidadeMedida;
  fatorCorrecao: number;
}
export interface FichaPayload {
  rendimento: number;
  modoPreparo?: string | null;
  itens: FichaItemPayload[];
}

/** Resultado só do cálculo de custo. */
export interface Custo {
  pratoId: number;
  precoVenda: number;
  custo: number;
  foodCostPercent: number;
  cor: CorFoodCost;
  alerta: boolean;
}
