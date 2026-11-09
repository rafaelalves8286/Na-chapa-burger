import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Page, Pedido, StatusPedido } from '../models';

/** Pedidos do painel (cozinha/gerência). Sempre usa a API real (o painel não tem modo mock). */
@Injectable({ providedIn: 'root' })
export class AdminPedidoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/admin/pedidos`;

  /** GET /api/admin/pedidos?status=&page=&size= */
  listar(status: StatusPedido | null = null, page = 0, size = 100): Observable<Page<Pedido>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) params = params.set('status', status);
    return this.http.get<Page<Pedido>>(this.url, { params });
  }

  /** PATCH /api/admin/pedidos/{id}/status */
  mudarStatus(id: number, status: StatusPedido): Observable<Pedido> {
    return this.http.patch<Pedido>(`${this.url}/${id}/status`, { status });
  }

  /** PATCH /api/admin/pedidos/{id}/cancelar */
  cancelar(id: number, motivo: string): Observable<Pedido> {
    return this.http.patch<Pedido>(`${this.url}/${id}/cancelar`, { motivo });
  }
}
