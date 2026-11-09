import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Categoria, Custo, Ficha, FichaPayload, Ingrediente, Page, Prato, StatusPrato } from '../models';

/** Payload de categoria (RF-009). */
export interface CategoriaPayload {
  nome: string;
  descricao?: string | null;
  ordem?: number | null;
  status?: 'ATIVO' | 'INATIVO';
}

/** Payload de prato (RF-010). */
export interface PratoPayload {
  categoriaId: number;
  nome: string;
  descricao?: string | null;
  fotoUrl?: string | null;
  sabores?: string | null;
  precoVenda: number;
  tempoPreparoMin: number;
  status?: StatusPrato;
}

/** CRUD de cardápio do painel (categorias, pratos) + lista de ingredientes para a ficha. */
@Injectable({ providedIn: 'root' })
export class AdminCardapioService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // ---- Categorias ----
  listarCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.base}/admin/categorias`);
  }
  criarCategoria(req: CategoriaPayload): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.base}/admin/categorias`, req);
  }
  atualizarCategoria(id: number, req: CategoriaPayload): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.base}/admin/categorias/${id}`, req);
  }
  desativarCategoria(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/categorias/${id}`);
  }

  // ---- Pratos ----
  listarPratos(page = 0, size = 100): Observable<Page<Prato>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<Prato>>(`${this.base}/admin/pratos`, { params });
  }
  criarPrato(req: PratoPayload): Observable<Prato> {
    return this.http.post<Prato>(`${this.base}/admin/pratos`, req);
  }
  atualizarPrato(id: number, req: PratoPayload): Observable<Prato> {
    return this.http.put<Prato>(`${this.base}/admin/pratos/${id}`, req);
  }
  mudarStatusPrato(id: number, status: StatusPrato): Observable<Prato> {
    return this.http.patch<Prato>(`${this.base}/admin/pratos/${id}/status`, { status });
  }
  desativarPrato(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/admin/pratos/${id}`);
  }

  // ---- Ingredientes (para a ficha técnica) ----
  listarIngredientes(): Observable<Ingrediente[]> {
    return this.http.get<Ingrediente[]>(`${this.base}/admin/ingredientes`);
  }

  // ---- Ficha técnica + custo (bloco 4) ----
  buscarFicha(pratoId: number): Observable<Ficha> {
    return this.http.get<Ficha>(`${this.base}/admin/pratos/${pratoId}/ficha`);
  }
  salvarFicha(pratoId: number, req: FichaPayload): Observable<Ficha> {
    return this.http.put<Ficha>(`${this.base}/admin/pratos/${pratoId}/ficha`, req);
  }
  calcularCusto(pratoId: number): Observable<Custo> {
    return this.http.get<Custo>(`${this.base}/admin/pratos/${pratoId}/custo`);
  }
}
