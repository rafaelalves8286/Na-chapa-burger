import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { mockApi } from '../mock/mock-api';
import { Categoria, Page, Prato } from '../models';

/** Cardápio PÚBLICO (não precisa de login). */
@Injectable({ providedIn: 'root' })
export class CardapioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/cardapio`;

  /** GET /api/cardapio?categoriaId=&page=&size=  (RF-001) */
  listar(categoriaId: number | null = null, page = 0, size = 50): Observable<Page<Prato>> {
    if (environment.useMock) return mockApi.cardapio(categoriaId, page, size);
    let params = new HttpParams().set('page', page).set('size', size);
    if (categoriaId != null) params = params.set('categoriaId', categoriaId);
    return this.http.get<Page<Prato>>(this.url, { params });
  }

  /** GET /api/cardapio/{id}  (RF-002) */
  buscar(id: number): Observable<Prato> {
    if (environment.useMock) return mockApi.prato(id);
    return this.http.get<Prato>(`${this.url}/${id}`);
  }

  /** GET /api/cardapio/categorias — endpoint extra (público) para montar o filtro. */
  categorias(): Observable<Categoria[]> {
    if (environment.useMock) return mockApi.categorias();
    return this.http.get<Categoria[]>(`${this.url}/categorias`);
  }
}
