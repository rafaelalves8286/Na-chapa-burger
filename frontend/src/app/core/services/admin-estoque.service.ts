import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EstoqueItem, Ingrediente, IngredientePayload, MovimentacaoPayload, Status } from '../models';

/** Estoque + CRUD de ingredientes (bloco 6/8). */
@Injectable({ providedIn: 'root' })
export class AdminEstoqueService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // ---- Estoque ----
  listar(): Observable<EstoqueItem[]> {
    return this.http.get<EstoqueItem[]>(`${this.base}/admin/estoque`);
  }
  movimentar(ingredienteId: number, req: MovimentacaoPayload): Observable<EstoqueItem> {
    return this.http.post<EstoqueItem>(`${this.base}/admin/estoque/${ingredienteId}/movimentacoes`, req);
  }

  // ---- Ingredientes ----
  criarIngrediente(req: IngredientePayload): Observable<Ingrediente> {
    return this.http.post<Ingrediente>(`${this.base}/admin/ingredientes`, req);
  }
  atualizarIngrediente(id: number, req: IngredientePayload): Observable<Ingrediente> {
    return this.http.put<Ingrediente>(`${this.base}/admin/ingredientes/${id}`, req);
  }
  mudarStatusIngrediente(id: number, status: Status): Observable<Ingrediente> {
    return this.http.patch<Ingrediente>(`${this.base}/admin/ingredientes/${id}/status`, { status });
  }
}
