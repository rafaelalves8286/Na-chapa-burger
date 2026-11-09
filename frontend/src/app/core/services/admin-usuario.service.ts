import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario, UsuarioAdminPayload } from '../models';

/** Gestão de usuários/funcionários pelo admin (RF-041). */
@Injectable({ providedIn: 'root' })
export class AdminUsuarioService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.base}/admin/usuarios`);
  }
  criar(req: UsuarioAdminPayload): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.base}/admin/usuarios`, req);
  }
  atualizar(id: number, req: UsuarioAdminPayload): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.base}/admin/usuarios/${id}`, req);
  }
  mudarStatus(id: number, status: 'ATIVO' | 'INATIVO'): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.base}/admin/usuarios/${id}/status`, { status });
  }
}
