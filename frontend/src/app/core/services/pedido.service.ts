import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockApi } from '../mock/mock-api';
import { CriarPedidoRequest, Page, Pedido, StatusPedidoResponse } from '../models';
import { AuthService } from './auth.service';

/** Pedidos do CLIENTE logado (o painel admin terá outro service). */
@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly url = `${environment.apiUrl}/pedidos`;

  private get clienteId(): number {
    return this.auth.usuario()?.id ?? 0;
  }

  /** POST /api/pedidos  (RF-006). Pode devolver 422 se faltar estoque (RN03). */
  criar(req: CriarPedidoRequest): Observable<Pedido> {
    if (environment.useMock) return mockApi.criarPedido(this.clienteId, req);
    return this.http.post<Pedido>(this.url, req);
  }

  /** GET /api/pedidos/meus?page=&size=  (RF-008) */
  meus(page = 0, size = 5): Observable<Page<Pedido>> {
    if (environment.useMock) return mockApi.meusPedidos(this.clienteId, page, size);
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<Page<Pedido>>(`${this.url}/meus`, { params });
  }

  /** GET /api/pedidos/{id} — endpoint extra para mostrar o detalhe na tela de acompanhamento. */
  buscar(id: number): Observable<Pedido> {
    if (environment.useMock) return mockApi.pedido(this.clienteId, id);
    return this.http.get<Pedido>(`${this.url}/${id}`);
  }

  /** GET /api/pedidos/{id}/status  (RF-007) */
  status(id: number): Observable<StatusPedidoResponse> {
    if (environment.useMock) return mockApi.statusPedido(this.clienteId, id);
    return this.http.get<StatusPedidoResponse>(`${this.url}/${id}/status`);
  }
}
