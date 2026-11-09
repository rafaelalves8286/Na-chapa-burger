import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** AuthGuard (RF-043): "está logado?". Se não, vai para /login e volta depois (returnUrl). */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.sessaoValida()) return true;
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
