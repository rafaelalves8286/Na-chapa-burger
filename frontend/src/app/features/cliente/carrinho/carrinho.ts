import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { ItemCarrinho } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { CartService, QTD_MAXIMA } from '../../../core/services/cart.service';
import { NotifyService } from '../../../core/services/notify.service';
import { visualDaCategoria } from '../../../core/utils/visual-categoria';

/** RF-003: carrinho com subtotal por item, total geral, alterar quantidade e remover. */
@Component({
  selector: 'app-carrinho',
  imports: [CurrencyPipe, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <div class="container container-md page">
      <h1 class="page-title">Seu carrinho</h1>
      <p class="page-sub">Confira os itens antes de finalizar.</p>

      @if (cart.vazio()) {
        <div class="panel centered">
          <mat-icon>shopping_bag</mat-icon>
          <h2>Seu carrinho está vazio</h2>
          <p>Que tal começar por um Chapa Clássico?</p>
          <a mat-flat-button routerLink="/" class="btn-ember btn-lg">Ver cardápio</a>
        </div>
      } @else {
        <div class="layout">
          <div class="stack">
            @for (item of cart.itens(); track item) {
              <article class="item panel">
                <div class="prato-visual mini" [class]="'prato-visual mini ' + visual(item).classe">
                  @if (item.fotoUrl) { <img [src]="item.fotoUrl" [alt]="item.nome" /> } @else { <mat-icon>{{ visual(item).icone }}</mat-icon> }
                </div>
                <div class="dados">
                  <div class="row-between">
                    <h3>{{ item.nome }}</h3>
                    <button mat-icon-button (click)="cart.remover(item)" [attr.aria-label]="'Remover ' + item.nome"><mat-icon>delete_outline</mat-icon></button>
                  </div>
                  @if (item.observacoes) { <p class="obs muted"><mat-icon inline>edit_note</mat-icon> {{ item.observacoes }}</p> }
                  <div class="row-between">
                    <div class="qty" role="group" [attr.aria-label]="'Quantidade de ' + item.nome">
                      <button type="button" (click)="cart.alterarQuantidade(item, item.quantidade - 1)" aria-label="Diminuir"><mat-icon>remove</mat-icon></button>
                      <span>{{ item.quantidade }}</span>
                      <button type="button" (click)="cart.alterarQuantidade(item, item.quantidade + 1)" [disabled]="item.quantidade >= max" aria-label="Aumentar"><mat-icon>add</mat-icon></button>
                    </div>
                    <div class="text-end">
                      <div class="price">{{ item.precoUnitario * item.quantidade | currency: 'BRL' }}</div>
                      <small class="muted">{{ item.precoUnitario | currency: 'BRL' }} cada</small>
                    </div>
                  </div>
                </div>
              </article>
            }
          </div>

          <aside class="resumo panel stack">
            <h2>Resumo</h2>
            <div class="row-between"><span class="muted">{{ cart.quantidadeTotal() }} {{ cart.quantidadeTotal() === 1 ? 'item' : 'itens' }}</span><span>{{ cart.total() | currency: 'BRL' }}</span></div>
            <div class="row-between"><span class="muted">Entrega</span><span class="chip chip-ok">Grátis</span></div>
            <hr />
            <div class="row-between total"><strong>Total</strong><span class="price">{{ cart.total() | currency: 'BRL' }}</span></div>
            <button mat-flat-button class="btn-ember btn-lg" (click)="finalizar()">Finalizar pedido</button>
            <a mat-button routerLink="/">Continuar comprando</a>
            <button mat-button (click)="cart.limpar()">Esvaziar carrinho</button>
          </aside>
        </div>
      }
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: 1fr 320px; gap: 20px; align-items: start; }
    .item { display: flex; gap: 16px; padding: 14px; }
    .mini { width: 96px; height: 96px; border-radius: 12px; flex: none; }
    .mini mat-icon { width: 40px; height: 40px; font-size: 40px; }
    .dados { flex: 1; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    h3 { font-size: 1.1rem; font-weight: 700; }
    .obs { margin: 0; display: flex; align-items: center; gap: 4px; font-size: .9rem; }
    .obs mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .text-end { text-align: right; }
    .resumo { position: sticky; top: 84px; }
    .resumo hr { width: 100%; border: 0; border-top: 1px solid var(--bb-line); margin: 0; }
    .total .price { font-size: 1.5rem; }
    @media (max-width: 820px) { .layout { grid-template-columns: 1fr; } .resumo { position: static; } }
  `,
})
export class Carrinho {
  protected readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  protected readonly max = QTD_MAXIMA;

  /** Se não está logado, vai para o login e volta para o checkout (RF-005 / fluxo 8.1 passo 4). */
  protected finalizar(): void {
    if (this.auth.isInterno()) {
      this.notify.erro('Contas internas não fazem pedidos. Entre com uma conta de cliente.');
      return;
    }
    if (this.auth.sessaoValida()) {
      this.router.navigate(['/checkout']);
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
    }
  }

  protected visual(i: ItemCarrinho) {
    return visualDaCategoria(i.categoriaNome);
  }
}
