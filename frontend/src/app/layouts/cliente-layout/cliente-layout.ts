import { Component, inject } from '@angular/core';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

/** Moldura da área do CLIENTE: cabeçalho com a logo, carrinho/login e rodapé. */
@Component({
  selector: 'app-cliente-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatMenuModule, MatBadgeModule, MatDividerModule],
  template: `
    <header class="topo">
      <div class="container topo-in">
        <a routerLink="/" class="marca" aria-label="Na Chapa Burger — início">
          <img src="logo-nachapa.png" alt="Na Chapa Burger" height="46" />
        </a>

        <nav class="nav">
          <a routerLink="/" routerLinkActive="ativo" [routerLinkActiveOptions]="{ exact: true }">Cardápio</a>
          @if (auth.logado() && !auth.isInterno()) {
            <a routerLink="/meus-pedidos" routerLinkActive="ativo">Meus pedidos</a>
          }
        </nav>

        <span class="spacer"></span>

        <a mat-icon-button routerLink="/carrinho" aria-label="Abrir carrinho"
           [matBadge]="cart.quantidadeTotal()" [matBadgeHidden]="cart.quantidadeTotal() === 0" matBadgeColor="warn">
          <mat-icon>shopping_bag</mat-icon>
        </a>

        @if (auth.logado()) {
          <button mat-button [matMenuTriggerFor]="menu" class="usuario">
            <mat-icon>account_circle</mat-icon>
            <span class="nome">{{ primeiroNome() }}</span>
          </button>
          <mat-menu #menu="matMenu">
            @if (auth.isInterno()) {
              <a mat-menu-item routerLink="/admin"><mat-icon>dashboard</mat-icon> Painel da cozinha</a>
            } @else {
              <a mat-menu-item routerLink="/meus-pedidos"><mat-icon>receipt_long</mat-icon> Meus pedidos</a>
            }
            <mat-divider />
            <button mat-menu-item (click)="auth.logout()"><mat-icon>logout</mat-icon> Sair</button>
          </mat-menu>
        } @else {
          <a mat-flat-button routerLink="/login" class="btn-ember entrar">Entrar</a>
        }
      </div>
    </header>

    <main><router-outlet /></main>

    <footer class="rodape">
      <div class="container rodape-in">
        <img src="logo-nachapa.png" alt="Na Chapa Burger" height="64" />
        <p>Só delivery · feito na chapa, com amor.</p>
      </div>
    </footer>
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    main { flex: 1; }
    .topo { position: sticky; top: 0; z-index: 10; background: rgb(16 16 16 / 82%); backdrop-filter: blur(10px); border-bottom: 1px solid var(--bb-line); }
    .topo-in { display: flex; align-items: center; gap: 12px; min-height: 68px; }
    .marca { display: inline-flex; align-items: center; text-decoration: none; }
    .marca img { display: block; }
    .nav { display: flex; gap: 4px; margin-left: 20px; }
    .nav a { color: rgb(255 255 255 / 72%); text-decoration: none; padding: 8px 12px; border-radius: 10px; font-weight: 600; }
    .nav a:hover { color: #fff; background: rgb(255 255 255 / 8%); }
    .nav a.ativo { color: var(--bb-lime); background: rgb(200 255 0 / 12%); }
    .topo a[mat-icon-button], .usuario { color: #fff; }
    .entrar { margin-left: 4px; }
    .rodape { background: var(--bb-black-2); border-top: 1px solid var(--bb-line); color: rgb(255 255 255 / 65%); padding: 32px 0; }
    .rodape-in { display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
    .rodape p { margin: 0; font-size: .92rem; }
    @media (max-width: 640px) {
      .nav { margin-left: 4px; }
      .nav a { padding: 8px; }
      .nome { display: none; }
      .marca img { height: 38px; }
    }
  `,
})
export class ClienteLayout {
  protected readonly auth = inject(AuthService);
  protected readonly cart = inject(CartService);

  protected primeiroNome(): string {
    return this.auth.usuario()?.nome.split(' ')[0] ?? '';
  }
}
