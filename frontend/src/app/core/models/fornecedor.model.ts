import { Status } from './ingrediente.model';

/** Tabela `fornecedor` (RF-020). */
export interface Fornecedor {
  id: number;
  razaoSocial: string;
  cnpj: string;
  telefone?: string | null;
  email?: string | null;
  categoriasProdutos?: string | null;
  status: Status;
}
export interface FornecedorPayload {
  razaoSocial: string;
  cnpj: string;
  telefone?: string | null;
  email?: string | null;
  categoriasProdutos?: string | null;
  status: Status;
}
