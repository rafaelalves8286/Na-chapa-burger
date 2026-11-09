import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { ClienteLayout } from './layouts/cliente-layout/cliente-layout';

export const routes: Routes = [
  // ===== Área do CLIENTE (cardápio é público; checkout/pedidos exigem login) =====
  {
    path: '',
    component: ClienteLayout,
    children: [
      {
        path: '', pathMatch: 'full', title: 'Cardápio · Na Chapa Burger',
        loadComponent: () => import('./features/cliente/cardapio/cardapio').then((m) => m.Cardapio),
      },
      {
        path: 'prato/:id', title: 'Prato · Na Chapa Burger',
        loadComponent: () => import('./features/cliente/prato-detalhe/prato-detalhe').then((m) => m.PratoDetalhe),
      },
      {
        path: 'carrinho', title: 'Carrinho · Na Chapa Burger',
        loadComponent: () => import('./features/cliente/carrinho/carrinho').then((m) => m.Carrinho),
      },
      {
        path: 'login', title: 'Entrar · Na Chapa Burger',
        loadComponent: () => import('./features/cliente/login/login').then((m) => m.Login),
      },
      {
        path: 'cadastro', title: 'Criar conta · Na Chapa Burger',
        loadComponent: () => import('./features/cliente/cadastro/cadastro').then((m) => m.Cadastro),
      },
      {
        path: 'checkout', title: 'Finalizar pedido · Na Chapa Burger',
        canActivate: [authGuard, roleGuard], data: { roles: ['CLIENTE'] },
        loadComponent: () => import('./features/cliente/checkout/checkout').then((m) => m.Checkout),
      },
      {
        path: 'pedido/:id', title: 'Acompanhar pedido · Na Chapa Burger',
        canActivate: [authGuard, roleGuard], data: { roles: ['CLIENTE'] },
        loadComponent: () =>
          import('./features/cliente/pedido-acompanhar/pedido-acompanhar').then((m) => m.PedidoAcompanhar),
      },
      {
        path: 'meus-pedidos', title: 'Meus pedidos · Na Chapa Burger',
        canActivate: [authGuard, roleGuard], data: { roles: ['CLIENTE'] },
        loadComponent: () => import('./features/cliente/meus-pedidos/meus-pedidos').then((m) => m.MeusPedidos),
      },
    ],
  },

  // ===== Painel ADMIN / GERENTE / COZINHEIRO (os próximos blocos entram aqui como filhos) =====
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'GERENTE', 'COZINHEIRO'] },
    children: [
      {
        path: '', title: 'Painel · Na Chapa Burger',
        loadComponent: () => import('./features/admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'pedidos', title: 'Cozinha · Na Chapa Burger',
        loadComponent: () => import('./features/admin/pedidos-cozinha/pedidos-cozinha').then((m) => m.PedidosCozinha),
      },
      {
        path: 'cardapio', title: 'Cardápio · Na Chapa Burger',
        canActivate: [roleGuard], data: { roles: ['ADMIN', 'GERENTE'] },
        loadComponent: () => import('./features/admin/cardapio-admin/cardapio-admin').then((m) => m.CardapioAdmin),
      },
      {
        path: 'estoque', title: 'Estoque · Na Chapa Burger',
        canActivate: [roleGuard], data: { roles: ['ADMIN', 'GERENTE'] },
        loadComponent: () => import('./features/admin/estoque/estoque').then((m) => m.Estoque),
      },
      {
        path: 'compras', title: 'Compras · Na Chapa Burger',
        canActivate: [roleGuard], data: { roles: ['ADMIN', 'GERENTE'] },
        loadComponent: () => import('./features/admin/compras/compras').then((m) => m.Compras),
      },
      {
        path: 'usuarios', title: 'Usuários · Na Chapa Burger',
        canActivate: [roleGuard], data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin/usuarios/usuarios').then((m) => m.Usuarios),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
