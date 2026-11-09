import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Perfil } from '../models';
import { AuthService } from '../services/auth.service';

/**
 * RoleGuard (RF-043): "tem permissão?". Os perfis aceitos ficam em `data.roles` da rota.
 * Ex.: { path: 'fornecedores', canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN','GERENTE'] } }
 */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const permitidos = (route.data['roles'] ?? []) as Perfil[];
  const perfil = auth.perfil();
  if (perfil && permitidos.includes(perfil)) return true;
  // Logado, mas sem permissão (ex.: cliente tentando abrir /admin): manda para a "casa" dele.
  return router.createUrlTree([auth.rotaInicial()]);
};
