/** Perfis do sistema (SRS 1.3 / RF-040). */
export type Perfil = 'ADMIN' | 'GERENTE' | 'COZINHEIRO' | 'CLIENTE';

export const PERFIS_INTERNOS: Perfil[] = ['ADMIN', 'GERENTE', 'COZINHEIRO'];

/** Tabela `usuario` (a senha NUNCA vem do back: RNF01). */
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
  telefone?: string;
  endereco?: string;
  status: 'ATIVO' | 'INATIVO';
}

/** POST /api/auth/login */
export interface LoginRequest {
  email: string;
  senha: string;
}

/** POST /api/auth/register (RF-039) */
export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
  telefone: string;
  endereco: string;
}

/** Resposta de login/cadastro: JWT (com o perfil no payload) + dados do usuário. */
export interface AuthResponse {
  token: string;
  usuario: Usuario;
}

/** Campos que o back coloca no payload do JWT. */
export interface JwtPayload {
  sub: string;
  role: Perfil;
  exp: number; // segundos desde 1970
}

/** Criar/editar usuário pelo admin (RF-041). senha vazia na edição = mantém a atual. */
export interface UsuarioAdminPayload {
  nome: string;
  email: string;
  perfil: Perfil;
  senha?: string | null;
  telefone?: string | null;
  endereco?: string | null;
  status: 'ATIVO' | 'INATIVO';
}
