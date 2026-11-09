import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { Subscription, switchMap, takeWhile, timer } from 'rxjs';
import { CICLO_STATUS, Pedido, ROTULO_STATUS, StatusPedido } from '../../../core/models';
import { PedidoService } from '../../../core/services/pedido.service';

const ETAPAS: { status: StatusPedido; icone: string }[] = [
  { status: 'RECEBIDO', icone: 'receipt_long' },
  { status: 'CONFIRMADO', icone: 'thumb_up' },
  { status: 'EM_PREPARO', icone: 'local_fire_department' },
  { status: 'PRONTO', icone: 'takeout_dining' },
  { status: 'SAIU_ENTREGA', icone: 'delivery_dining' },
];

/** RF-007: status atual do pedido com timeline visual, atualizada automaticamente. */
@Component({
  selector: 'app-pedido-acompanhar',
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="container container-md page">
      @if (carregando()) {
        <div class="centered"><mat-spinner diameter="40" /></div>
      } @else if (!pedido()) {
        <div class="centered">
          <mat-icon>search_off</mat-icon>
          <h2>Pedido não encontrado</h2>
          <a mat-flat-button routerLink="/meus-pedidos" class="btn-ember">Meus pedidos</a>
        </div>
      } @else {
        @let p = pedido()!;
        @if (novo()) {
          <div class="parabens panel">
            <mat-icon>celebration</mat-icon>
            <div><h1>Pedido confirmado!</h1><p class="muted">Recebemos seu pedido e a cozinha já vai começar.</p></div>
          </div>
        } @else {
          <h1 class="page-title">Acompanhar pedido</h1>
        }

        <section class="panel stack">
          <div class="row-between">
            <div><span class="muted">Pedido&nbsp;</span><strong class="display">#{{ p.id }}</strong></div>
            <span class="chip" [class.chip-ok]="p.status === 'FINALIZADO'" [class.chip-erro]="p.status === 'CANCELADO'" [class.chip-andamento]="p.status !== 'FINALIZADO' && p.status !== 'CANCELADO'">
              {{ rotulo(p.status) }}
            </span>
          </div>

          @if (p.status === 'CANCELADO') {
            <div class="erro-box" role="alert"><mat-icon>cancel</mat-icon>
              <div><strong>Pedido cancelado.</strong>@if (p.motivoCancelamento) { <br />Motivo: {{ p.motivoCancelamento }} }</div>
            </div>
          } @else {
            <ol class="timeline" aria-label="Etapas do pedido">
              @for (e of etapas; track e.status; let i = $index) {
                <li [class.feito]="i < indice()" [class.atual]="i === indice()">
                  <span class="bolinha"><mat-icon>{{ i < indice() ? 'check' : e.icone }}</mat-icon></span>
                  <span class="nome">{{ rotulo(e.status) }}</span>
                </li>
              }
            </ol>
            @if (p.status === 'FINALIZADO') {
              <div class="ok-box"><mat-icon>verified</mat-icon> Pedido entregue. Bom apetite!</div>
            } @else {
              <p class="muted aviso"><mat-icon inline>sync</mat-icon> Esta tela se atualiza sozinha.</p>
            }
          }
        </section>

        <section class="panel stack">
          <h2>Itens</h2>
          @for (i of p.itens; track $index) {
            <div class="linha">
              <span>{{ i.quantidade }}× {{ i.pratoNome }}@if (i.observacoes) {<br /><small class="muted">{{ i.observacoes }}</small>}</span>
              <span>{{ i.precoUnitario * i.quantidade | currency: 'BRL' }}</span>
            </div>
          }
          <hr />
          <div class="row-between"><strong>Total</strong><span class="price total">{{ p.valorTotal | currency: 'BRL' }}</span></div>
          <p class="muted info"><mat-icon inline>location_on</mat-icon> {{ p.enderecoEntrega }}</p>
          <p class="muted info"><mat-icon inline>event</mat-icon> {{ p.createdAt | date: "dd/MM/yyyy 'às' HH:mm" }} · pagamento simulado (pago)</p>
        </section>

        <div class="row acoes">
          <a mat-stroked-button routerLink="/meus-pedidos">Meus pedidos</a>
          <a mat-flat-button routerLink="/" class="btn-ember">Pedir mais</a>
        </div>
      }
    </div>
  `,
  styles: `
    .container > * + * { margin-top: 16px; }
    .parabens { display: flex; align-items: center; gap: 16px; background: linear-gradient(135deg, #fff3de, #ffe1bd); border-color: #f2c88a; }
    .parabens mat-icon { width: 48px; height: 48px; font-size: 48px; color: var(--bb-ember); flex: none; }
    .parabens h1 { font-size: 1.8rem; font-weight: 800; }
    .parabens p { margin: 4px 0 0; }
    .timeline { display: flex; list-style: none; margin: 8px 0 0; padding: 0; }
    .timeline li { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative; text-align: center; color: var(--bb-muted); font-size: .85rem; font-weight: 600; }
    .timeline li::before { content: ''; position: absolute; top: 22px; right: 50%; width: 100%; height: 3px; background: var(--bb-line); z-index: 0; }
    .timeline li:first-child::before { display: none; }
    .bolinha { position: relative; z-index: 1; width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: var(--bb-cream); border: 2px solid var(--bb-line); }
    .timeline li.feito::before, .timeline li.atual::before { background: var(--bb-ember); }
    .timeline li.feito .bolinha { background: var(--bb-ember); border-color: var(--bb-ember); color: #fff; }
    .timeline li.feito, .timeline li.atual { color: var(--bb-ink); }
    .timeline li.atual .bolinha { border-color: var(--bb-ember); color: var(--bb-ember); background: #fff; animation: pulsa 1.6s ease-in-out infinite; }
    @keyframes pulsa { 0%, 100% { box-shadow: 0 0 0 0 rgb(217 72 15 / 45%); } 50% { box-shadow: 0 0 0 10px rgb(217 72 15 / 0%); } }
    @media (prefers-reduced-motion: reduce) { .timeline li.atual .bolinha { animation: none; } }
    .aviso { margin: 4px 0 0; display: flex; align-items: center; gap: 4px; font-size: .9rem; }
    .ok-box { display: flex; gap: 8px; align-items: center; background: #def2e5; color: #1f6a3f; border-radius: 12px; padding: 12px 14px; font-weight: 600; }
    h2 { font-size: 1.2rem; font-weight: 700; }
    .linha { display: flex; justify-content: space-between; gap: 12px; }
    hr { width: 100%; border: 0; border-top: 1px solid var(--bb-line); margin: 0; }
    .total { font-size: 1.4rem; }
    .info { margin: 0; display: flex; align-items: center; gap: 6px; }
    .acoes { justify-content: flex-end; }
    @media (max-width: 560px) { .timeline li .nome { font-size: .7rem; } .bolinha { width: 38px; height: 38px; } .timeline li::before { top: 18px; } }
  `,
})
export class PedidoAcompanhar {
  /** Da rota `/pedido/:id`; `novo` vem do query param `?novo=1` logo após confirmar. */
  readonly id = input.required<string>();
  readonly novo = input<string>();

  private readonly pedidos = inject(PedidoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly etapas = ETAPAS;
  protected readonly pedido = signal<Pedido | null>(null);
  protected readonly carregando = signal(true);
  /** Quantas etapas já foram concluídas (a etapa em andamento é a de índice `indice`). */
  protected readonly indice = computed(() => {
    const s = this.pedido()?.status;
    if (!s || s === 'CANCELADO') return 0;
    return s === 'FINALIZADO' ? ETAPAS.length : CICLO_STATUS.indexOf(s);
  });

  private polling?: Subscription;

  constructor() {
    effect(() => {
      const id = Number(this.id());
      this.polling?.unsubscribe();
      this.carregando.set(true);
      this.pedidos.buscar(id).subscribe({
        next: (p) => {
          this.pedido.set(p);
          this.carregando.set(false);
          this.acompanhar(id);
        },
        error: () => {
          this.pedido.set(null);
          this.carregando.set(false);
        },
      });
    });
  }

  /** Consulta o status a cada 5 s até o pedido terminar (FINALIZADO/CANCELADO). */
  private acompanhar(id: number): void {
    this.polling = timer(5000, 5000)
      .pipe(
        switchMap(() => this.pedidos.status(id)),
        takeWhile((s) => s.status !== 'FINALIZADO' && s.status !== 'CANCELADO', true),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (s) => this.pedido.update((p) => (p ? { ...p, status: s.status, updatedAt: s.updatedAt } : p)),
        error: () => { /* falha momentânea: o polling para; recarregar a página retoma */ },
      });
  }

  protected rotulo(s: StatusPedido): string {
    return ROTULO_STATUS[s];
  }
}
