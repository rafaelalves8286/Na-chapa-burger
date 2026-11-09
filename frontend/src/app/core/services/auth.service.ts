import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockApi } from '../mock/mock-api';
import { AuthResponse, LoginRequest, PERFIS_INTERNOS, Perfil, RegisterRequest, Usuario } from '../models';
import { decodificarJwt, tokenExpirado } from '../utils/jwt';

const CHAVE_TOKEN = 'bb_token';
const CHAVE_USUARIO = 'bb_usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(lerStorage(CHAVE_TOKEN));
  private readonly _usuario = signal<Usuario | null>(lerUsuario());

  readonly usuario = this._usuario.asReadonly();
  readonly token = this._token.asReadonly();
  readonly perfil = computed<Perfil | null>(() => {
    const t = this._token();
    return t ? (decodificarJwt(t)?.role ?? null) : null;
  });
  readonly logado = computed(() => !!this._token() && !!this._usuario());
  readonly isInterno = computed(() => {
    const p = this.perfil();
    return !!p && PERFIS_INTERNOS.includes(p);
  });

  /** Usado pelos guards: confere também se o token ainda não expirou (RNF02). */
  sessaoValida(): boolean {
    const t = this._token();
    if (!t || tokenExpirado(t)) {
      this.limparSessao();
      return false;
    }
    return true;
  }

  login(req: LoginRequest): Observable<AuthResponse> {
    const chamada = environment.useMock
      ? mockApi.login(req)
      : this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, req);
    return chamada.pipe(tap((r) => this.guardarSessao(r)));
  }

  register(req: RegisterRequest): Observable<AuthResponse> {
    const chamada = environment.useMock
      ? mockApi.register(req)
      : this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, req);
    return chamada.pipe(tap((r) => this.guardarSessao(r)));
  }

  logout(): void {
    this.limparSessao();
    this.router.navigate(['/']);
  }

  /** Para onde ir logo após o login, conforme o perfil. */
  rotaInicial(): string {
    if (this.perfil() === 'COZINHEIRO') return '/admin/pedidos'; // cozinheiro cai direto na tela da cozinha
    return this.isInterno() ? '/admin' : '/';
  }

  private guardarSessao(r: AuthResponse): void {
    this._token.set(r.token);
    this._usuario.set(r.usuario);
    escreverStorage(CHAVE_TOKEN, r.token);
    escreverStorage(CHAVE_USUARIO, JSON.stringify(r.usuario));
  }

  private limparSessao(): void {
    this._token.set(null);
    this._usuario.set(null);
    escreverStorage(CHAVE_TOKEN, null);
    escreverStorage(CHAVE_USUARIO, null);
  }
}

function lerStorage(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function escreverStorage(chave: string, valor: string | null): void {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch {
    /* ignora: a sessão vale só até recarregar a página */
  }
}

function lerUsuario(): Usuario | null {
  try {
    const bruto = lerStorage(CHAVE_USUARIO);
    return bruto ? (JSON.parse(bruto) as Usuario) : null;
  } catch {
    return null;
  }
}
