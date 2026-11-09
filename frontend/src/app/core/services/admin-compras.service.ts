import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Compra, CompraPayload, Fornecedor, FornecedorPayload, Ingrediente, Status } from '../models';

/** Fornecedores e compras (bloco 7). */
@Injectable({ providedIn: 'root' })
export class AdminComprasService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  // Fornecedores
  listarFornecedores(): Observable<Fornecedor[]> {
    return this.http.get<Fornecedor[]>(`${this.base}/admin/fornecedores`);
  }
  criarFornecedor(req: FornecedorPayload): Observable<Fornecedor> {
    return this.http.post<Fornecedor>(`${this.base}/admin/fornecedores`, req);
  }
  atualizarFornecedor(id: number, req: FornecedorPayload): Observable<Fornecedor> {
    return this.http.put<Fornecedor>(`${this.base}/admin/fornecedores/${id}`, req);
  }
  mudarStatusFornecedor(id: number, status: Status): Observable<Fornecedor> {
    return this.http.patch<Fornecedor>(`${this.base}/admin/fornecedores/${id}/status`, { status });
  }

  // Compras
  listarCompras(): Observable<Compra[]> {
    return this.http.get<Compra[]>(`${this.base}/admin/compras`);
  }
  criarCompra(req: CompraPayload): Observable<Compra> {
    return this.http.post<Compra>(`${this.base}/admin/compras`, req);
  }
  receberCompra(id: number): Observable<Compra> {
    return this.http.patch<Compra>(`${this.base}/admin/compras/${id}/receber`, {});
  }
  cancelarCompra(id: number): Observable<Compra> {
    return this.http.patch<Compra>(`${this.base}/admin/compras/${id}/cancelar`, {});
  }

  // Ingredientes ativos (para montar a compra)
  listarIngredientes(): Observable<Ingrediente[]> {
    return this.http.get<Ingrediente[]>(`${this.base}/admin/ingredientes`);
  }
}
