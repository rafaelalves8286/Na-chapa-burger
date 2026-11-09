import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardResumo } from '../models';

/** Dashboard financeiro (bloco 9). */
@Injectable({ providedIn: 'root' })
export class AdminDashboardService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  resumo(dias: number): Observable<DashboardResumo> {
    return this.http.get<DashboardResumo>(`${this.base}/admin/dashboard`, {
      params: new HttpParams().set('dias', dias),
    });
  }
}
