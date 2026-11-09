import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';
import { NotifyService } from '../services/notify.service';

/** RF-042: coloca `Authorization: Bearer <token>` em toda request à API e trata 401. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotifyService);

  const token = auth.token();
  const paraApi = req.url.startsWith(environment.apiUrl);
  const requisicao = token && paraApi ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(requisicao).pipe(
    catchError((err: HttpErrorResponse) => {
      const ehLogin = req.url.includes('/auth/');
      if (err.status === 401 && !ehLogin) {
        // Token vencido/inválido: limpa a sessão e leva para o login, voltando depois para onde estava.
        const returnUrl = router.url;
        auth.logout();
        router.navigate(['/login'], { queryParams: { returnUrl } });
        notify.erro('Sua sessão expirou. Entre novamente.');
      } else if (err.status === 0 || err.status >= 500) {
        notify.erro('Erro no servidor. Tente novamente em instantes.');
      }
      return throwError(() => err);
    }),
  );
};
