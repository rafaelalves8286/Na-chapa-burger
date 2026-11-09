import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { NotifyService } from '../../../core/services/notify.service';
import { PedidoService } from '../../../core/services/pedido.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

/** RF-006: resumo do carrinho + endereço + "Confirmar Pedido" (pagamento simulado). */
@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule],
  template: `
    <div class="container container-md page">
      <h1 class="page-title">Finalizar pedido</h1>
      <p class="page-sub">Falta pouco: confira os dados e confirme.</p>

      @if (cart.vazio()) {
        <div class="panel centered">
          <mat-icon>shopping_bag</mat-icon>
          <h2>Seu carrinho está vazio</h2>
          <a mat-flat-button routerLink="/" class="btn-ember">Ver cardápio</a>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="confirmar()" class="layout" novalidate>
          <div class="stack">
            <section class="panel stack">
              <h2><mat-icon inline>location_on</mat-icon> Entrega</h2>
              <mat-form-field appearance="outline">
                <mat-label>Endereço de entrega</mat-label>
                <textarea matInput rows="2" formControlName="enderecoEntrega"></textarea>
                @if (form.controls.enderecoEntrega.touched && form.controls.enderecoEntrega.invalid) { <mat-error>Informe o endereço (mín. 10 caracteres)</mat-error> }
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Observações para a cozinha (opcional)</mat-label>
                <textarea matInput rows="2" maxlength="200" formControlName="observacoes"></textarea>
              </mat-form-field>
            </section>

            <section class="panel stack">
              <h2><mat-icon inline>payments</mat-icon> Pagamento</h2>
              <div class="pgto"><mat-icon>credit_card</mat-icon>
                <div><strong>Pagamento simulado</strong><br /><span class="muted">Nenhuma cobrança real: ao confirmar, o pedido é marcado como pago.</span></div>
              </div>
            </section>
          </div>

          <aside class="panel stack resumo">
            <h2>Seu pedido</h2>
            @for (i of cart.itens(); track i) {
              <div class="linha">
                <span>{{ i.quantidade }}× {{ i.nome }}@if (i.observacoes) {<br /><small class="muted">{{ i.observacoes }}</small>}</span>
                <span>{{ i.precoUnitario * i.quantidade | currency: 'BRL' }}</span>
              </div>
            }
            <hr />
            <div class="row-between"><strong>Total</strong><span class="price total">{{ cart.total() | currency: 'BRL' }}</span></div>

            @if (erro()) { <div class="erro-box" role="alert"><mat-icon>error</mat-icon> {{ erro() }}</div> }

            <button mat-flat-button class="btn-ember btn-lg" type="submit" [disabled]="enviando()">
              @if (enviando()) { <mat-spinner diameter="22" /> } @else { Confirmar pedido }
            </button>
            <a mat-button routerLink="/carrinho">Voltar ao carrinho</a>
          </aside>
        </form>
      }
    </div>
  `,
  styles: `
    .layout { display: grid; grid-template-columns: 1fr 340px; gap: 20px; align-items: start; }
    h2 { font-size: 1.2rem; font-weight: 700; display: flex; align-items: center; gap: 6px; }
    h2 mat-icon { color: var(--bb-ember); }
    .pgto { display: flex; gap: 12px; align-items: center; background: #f4efe4; border-radius: 12px; padding: 14px; }
    .pgto mat-icon { color: var(--bb-ember); }
    .resumo { position: sticky; top: 84px; }
    .resumo hr { width: 100%; border: 0; border-top: 1px solid var(--bb-line); margin: 0; }
    .linha { display: flex; justify-content: space-between; gap: 12px; font-size: .95rem; }
    .total { font-size: 1.5rem; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
    @media (max-width: 820px) { .layout { grid-template-columns: 1fr; } .resumo { position: static; } }
  `,
})
export class Checkout {
  protected readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly pedidos = inject(PedidoService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);
  private readonly fb = inject(FormBuilder);

  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    enderecoEntrega: [this.auth.usuario()?.endereco ?? '', [Validators.required, Validators.minLength(10)]],
    observacoes: [''],
  });

  protected confirmar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { enderecoEntrega, observacoes } = this.form.getRawValue();
    this.enviando.set(true);
    this.erro.set(null);

    this.pedidos
      .criar({
        enderecoEntrega,
        observacoes: observacoes.trim() || undefined,
        itens: this.cart.itens().map((i) => ({
          pratoId: i.pratoId, quantidade: i.quantidade, observacoes: i.observacoes || undefined,
        })),
      })
      .subscribe({
        next: (pedido) => {
          this.cart.limpar();
          this.notify.sucesso('Pedido confirmado!');
          this.router.navigate(['/pedido', pedido.id], { queryParams: { novo: 1 } });
        },
        error: (e: HttpErrorResponse) => {
          // 422 = falta de estoque (RN03): mostramos o que o back disse.
          this.erro.set(mensagemDeErro(e, 'Não foi possível confirmar o pedido.'));
          this.enviando.set(false);
        },
      });
  }
}
