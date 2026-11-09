import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Perfil } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';

interface ItemMenu {
  rotulo: string;
  icone: string;
  rota: string;
  perfis: Perfil[];
}

/**
 * Moldura do PAINEL (ADMIN / GERENTE / COZINHEIRO). O menu é filtrado pelo perfil (RF-040/RF-043).
 * A cada bloco novo, basta adicionar um item aqui e a rota filha em app.routes.ts.
 */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatSidenavModule, MatToolbarModule, MatListModule, MatIconModule, MatButtonModule],
  template: `
    <mat-sidenav-container class="shell">
      <mat-sidenav mode="side" opened class="menu">
        <div class="logo"><img src="logo-nachapa.png" alt="Na Chapa Burger" /></div>
        <mat-nav-list>
          @for (item of itensVisiveis(); track item.rota) {
            <a mat-list-item [routerLink]="item.rota" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: item.rota === '/admin' }">
              <mat-icon matListItemIcon>{{ item.icone }}</mat-icon>
              <span matListItemTitle>{{ item.rotulo }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar class="barra">
          <span class="muted">Painel da cozinha</span>
          <span class="spacer"></span>
          <span class="quem">{{ auth.usuario()?.nome }} <small class="chip">{{ auth.perfil() }}</small></span>
          <a mat-button routerLink="/">Ver site</a>
          <button mat-button (click)="auth.logout()"><mat-icon>logout</mat-icon> Sair</button>
        </mat-toolbar>
        <div class="conteudo"><router-outlet /></div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    .shell { min-height: 100vh; background: var(--bb-cream); }
    .menu { width: 248px; background: #0c0c0c; color: #fff; border-radius: 0; border: 0; }
    .logo { padding: 18px 16px 14px; }
    .logo img { width: 100%; max-width: 180px; height: auto; display: block; margin: 0 auto; }
    
    .menu a { color: rgb(255 255 255 / 80%); --mat-list-list-item-leading-icon-color: rgb(255 255 255 / 70%); --mat-list-list-item-label-text-color: rgb(255 255 255 / 85%); }
    .menu a.ativo { background: rgb(255 255 255 / 12%); }
    .barra { background: var(--bb-paper); border-bottom: 1px solid var(--bb-line); gap: 8px; }
    .quem { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
    .quem small { font-size: .7rem; }
    .conteudo { padding: 28px; }
    @media (max-width: 900px) { .menu { width: 200px; } .conteudo { padding: 16px; } .quem { display: none; } }
  `,
})
export class AdminLayout {
  protected readonly auth = inject(AuthService);

  /** Próximos blocos entram aqui (pedidos, pratos, estoque, fornecedores, usuários...). */
  private readonly menu: ItemMenu[] = [
    { rotulo: 'Cozinha', icone: 'soup_kitchen', rota: '/admin/pedidos', perfis: ['ADMIN', 'GERENTE', 'COZINHEIRO'] },
    { rotulo: 'Cardápio', icone: 'restaurant_menu', rota: '/admin/cardapio', perfis: ['ADMIN', 'GERENTE'] },
    { rotulo: 'Estoque', icone: 'inventory_2', rota: '/admin/estoque', perfis: ['ADMIN', 'GERENTE'] },
    { rotulo: 'Compras', icone: 'local_shipping', rota: '/admin/compras', perfis: ['ADMIN', 'GERENTE'] },
    { rotulo: 'Dashboard', icone: 'dashboard', rota: '/admin', perfis: ['ADMIN', 'GERENTE'] },
    { rotulo: 'Usuários', icone: 'group', rota: '/admin/usuarios', perfis: ['ADMIN'] },
  ];

  protected itensVisiveis(): ItemMenu[] {
    const perfil = this.auth.perfil();
    return this.menu.filter((i) => !!perfil && i.perfis.includes(perfil));
  }
}
