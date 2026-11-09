import { HttpErrorResponse } from '@angular/common/http';
import { Observable, delay, of, throwError } from 'rxjs';
import {
  AuthResponse, CICLO_STATUS, Categoria, CriarPedidoRequest, LoginRequest, Page, Pedido,
  Prato, RegisterRequest, StatusPedido, StatusPedidoResponse,
} from '../models';
import { MOCK_CATEGORIAS, MOCK_PRATOS, MOCK_USUARIOS_INICIAIS, MockUsuario } from './mock-data';

/**
 * "Back-end falso" que roda no navegador. Imita o formato das respostas do Spring
 * (inclusive erros HTTP) para que, na hora de trocar pelo back real, só os services mudem.
 */

const LATENCIA_MS = 350;
const CHAVE_USUARIOS = 'bb_mock_usuarios';
const CHAVE_PEDIDOS = 'bb_mock_pedidos';

/** Segundos após a criação em que o pedido avança de status (só para demonstração). */
const AVANCO_SEGUNDOS: Record<string, number> = {
  RECEBIDO: 0, CONFIRMADO: 8, EM_PREPARO: 20, PRONTO: 35, SAIU_ENTREGA: 55, FINALIZADO: 90,
};

function ler<T>(chave: string, padrao: T): T {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}

function gravar(chave: string, valor: unknown): void {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem localStorage: o mock continua funcionando só em memória nesta sessão */
  }
}

function erroHttp(status: number, message: string): Observable<never> {
  return throwError(() => new HttpErrorResponse({ status, error: { status, message } }));
}

function resposta<T>(valor: T): Observable<T> {
  return of(valor).pipe(delay(LATENCIA_MS));
}

function pagina<T>(todos: T[], page: number, size: number): Page<T> {
  const inicio = page * size;
  return {
    content: todos.slice(inicio, inicio + size),
    totalElements: todos.length,
    totalPages: Math.max(1, Math.ceil(todos.length / size)),
    number: page,
    size,
  };
}

/** JWT de mentira, mas no mesmo formato do real (header.payload.assinatura). */
function gerarJwtFalso(u: MockUsuario): string {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  const exp = Math.floor(Date.now() / 1000) + 8 * 60 * 60; // 8h (RNF02)
  return `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: String(u.id), role: u.perfil, exp })}.mock`;
}

function semSenha(u: MockUsuario): AuthResponse['usuario'] {
  const { senha: _senha, ...resto } = u; // RNF01: senha nunca sai na resposta
  return resto;
}

function usuarios(): MockUsuario[] {
  return ler<MockUsuario[]>(CHAVE_USUARIOS, MOCK_USUARIOS_INICIAIS);
}

/** Calcula o status "atual" do pedido pelo tempo decorrido (simula a cozinha trabalhando). */
function comStatusAtual(p: Pedido & { clienteId: number }): Pedido & { clienteId: number } {
  if (p.status === 'CANCELADO') return p;
  const seg = (Date.now() - new Date(p.createdAt).getTime()) / 1000;
  let atual: StatusPedido = 'RECEBIDO';
  for (const s of CICLO_STATUS) if (seg >= AVANCO_SEGUNDOS[s]) atual = s;
  return { ...p, status: atual };
}

type PedidoMock = Pedido & { clienteId: number };

export const mockApi = {
  // ---------- Auth ----------
  login(req: LoginRequest): Observable<AuthResponse> {
    const u = usuarios().find((x) => x.email.toLowerCase() === req.email.toLowerCase() && x.senha === req.senha);
    if (!u || u.status !== 'ATIVO') return erroHttp(401, 'E-mail ou senha inválidos.');
    return resposta({ token: gerarJwtFalso(u), usuario: semSenha(u) });
  },

  register(req: RegisterRequest): Observable<AuthResponse> {
    const lista = usuarios();
    if (lista.some((x) => x.email.toLowerCase() === req.email.toLowerCase())) {
      return erroHttp(409, 'Já existe uma conta com este e-mail.'); // RN10
    }
    const novo: MockUsuario = {
      id: Math.max(0, ...lista.map((x) => x.id)) + 1,
      nome: req.nome, email: req.email, senha: req.senha,
      telefone: req.telefone, endereco: req.endereco, perfil: 'CLIENTE', status: 'ATIVO',
    };
    gravar(CHAVE_USUARIOS, [...lista, novo]);
    return resposta({ token: gerarJwtFalso(novo), usuario: semSenha(novo) });
  },

  // ---------- Cardápio ----------
  categorias(): Observable<Categoria[]> {
    return resposta(MOCK_CATEGORIAS.filter((c) => c.status === 'ATIVO').sort((a, b) => a.ordem - b.ordem));
  },

  cardapio(categoriaId: number | null, page: number, size: number): Observable<Page<Prato>> {
    const ativos = MOCK_PRATOS.filter((p) => p.status === 'ATIVO' && (categoriaId == null || p.categoriaId === categoriaId)); // RN09
    return resposta(pagina(ativos, page, size));
  },

  prato(id: number): Observable<Prato> {
    const p = MOCK_PRATOS.find((x) => x.id === id && x.status === 'ATIVO');
    return p ? resposta(p) : erroHttp(404, 'Prato não encontrado.');
  },

  // ---------- Pedidos do cliente ----------
  criarPedido(clienteId: number, req: CriarPedidoRequest): Observable<Pedido> {
    const itens = req.itens.map((i) => {
      const prato = MOCK_PRATOS.find((p) => p.id === i.pratoId)!;
      return { pratoId: i.pratoId, pratoNome: prato.nome, quantidade: i.quantidade, precoUnitario: prato.precoVenda, observacoes: i.observacoes };
    });
    const todos = ler<PedidoMock[]>(CHAVE_PEDIDOS, []);
    const agora = new Date().toISOString();
    const novo: PedidoMock = {
      id: Math.max(1000, ...todos.map((p) => p.id)) + 1,
      clienteId, status: 'RECEBIDO',
      valorTotal: itens.reduce((t, i) => t + i.precoUnitario * i.quantidade, 0),
      enderecoEntrega: req.enderecoEntrega, observacoes: req.observacoes,
      createdAt: agora, updatedAt: agora, itens,
    };
    gravar(CHAVE_PEDIDOS, [...todos, novo]);
    return resposta(novo);
  },

  meusPedidos(clienteId: number, page: number, size: number): Observable<Page<Pedido>> {
    const meus = ler<PedidoMock[]>(CHAVE_PEDIDOS, [])
      .filter((p) => p.clienteId === clienteId)
      .map(comStatusAtual)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // mais recente primeiro (RF-008)
    return resposta(pagina(meus, page, size));
  },

  pedido(clienteId: number, id: number): Observable<Pedido> {
    const p = ler<PedidoMock[]>(CHAVE_PEDIDOS, []).find((x) => x.id === id && x.clienteId === clienteId);
    return p ? resposta(comStatusAtual(p)) : erroHttp(404, 'Pedido não encontrado.');
  },

  statusPedido(clienteId: number, id: number): Observable<StatusPedidoResponse> {
    const p = ler<PedidoMock[]>(CHAVE_PEDIDOS, []).find((x) => x.id === id && x.clienteId === clienteId);
    if (!p) return erroHttp(404, 'Pedido não encontrado.');
    const atual = comStatusAtual(p);
    return resposta({ id: atual.id, status: atual.status, updatedAt: atual.updatedAt });
  },
};
