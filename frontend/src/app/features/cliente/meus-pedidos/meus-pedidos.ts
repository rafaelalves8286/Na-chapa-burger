import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { Page, Pedido, ROTULO_STATUS, StatusPedido } from '../../../core/models';
import { PedidoService } from '../../../core/services/pedido.service';

/** RF-008: histórico de pedidos do cliente logado (mais recente primeiro, paginado). */
@Component({
  selector: 'app-meus-pedidos',
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatIconModule, MatPaginatorModule, MatProgressSpinnerModule],
  template: `
    <div class="container container-md page">
      <h1 class="page-title">Meus pedidos</h1>
      <p class="page-sub">Seu histórico, do mais recente para o mais antigo.</p>

      @if (carregando()) {
        <div class="centered"><mat-spinner diameter="40" /></div>
      } @else if (erro()) {
        <div class="panel centered">
          <mat-icon>cloud_off</mat-icon><h2>Não conseguimos carregar seus pedidos</h2>
          <button mat-flat-button class="btn-ember" (click)="carregar(pagina()?.number ?? 0)">Tentar de novo</button>
        </div>
      } @else if (!pagina() || pagina()!.content.length === 0) {
        <div class="panel centered">
          <mat-icon>receipt_long</mat-icon><h2>Você ainda não fez nenhum pedido</h2>
          <a mat-flat-button routerLink="/" class="btn-ember btn-lg">Ver cardápio</a>
        </div>
      } @else {
        <div class="stack">
          @for (p of pagina()!.content; track p.id) {
            <a class="pedido panel" [routerLink]="['/pedido', p.id]">
              <div class="row-between">
                <div><strong class="display">Pedido #{{ p.id }}</strong><br /><small class="muted">{{ p.createdAt | date: "dd/MM/yyyy 'às' HH:mm" }}</small></div>
                <span class="chip" [class.chip-ok]="p.status === 'FINALIZADO'" [class.chip-erro]="p.status === 'CANCELADO'" [class.chip-andamento]="p.status !== 'FINALIZADO' && p.status !== 'CANCELADO'">{{ rotulo(p.status) }}</span>
              </div>
              <p class="itens">{{ resumo(p) }}</p>
              <div class="row-between"><span class="muted">Total</span><span class="price">{{ p.valorTotal | currency: 'BRL' }}</span></div>
            </a>
          }
        </div>
        <mat-paginator [length]="pagina()!.totalElements" [pageSize]="pagina()!.size" [pageIndex]="pagina()!.number" [hidePageSize]="true" (page)="trocar($event)" />
      }
    </div>
  `,
  styles: `
    .pedido { display: block; color: inherit; text-decoration: none; transition: border-color .15s ease, transform .15s ease; }
    .pedido:hover { border-color: var(--bb-ember); transform: translateY(-2px); }
    .itens { margin: 10px 0; color: var(--bb-ink); }
    mat-paginator { margin-top: 16px; background: transparent; }
  `,
})
export class MeusPedidos implements OnInit {
  private readonly pedidos = inject(PedidoService);

  protected readonly pagina = signal<Page<Pedido> | null>(null);
  protected readonly carregando = signal(true);
  protected readonly erro = signal(false);

  ngOnInit(): void {
    this.carregar(0);
  }

  protected carregar(page: number): void {
    this.carregando.set(true);
    this.erro.set(false);
    this.pedidos.meus(page, 5).subscribe({
      next: (p) => { this.pagina.set(p); this.carregando.set(false); },
      error: () => { this.erro.set(true); this.carregando.set(false); },
    });
  }

  protected trocar(e: PageEvent): void {
    this.carregar(e.pageIndex);
  }

  protected rotulo(s: StatusPedido): string {
    return ROTULO_STATUS[s];
  }

  protected resumo(p: Pedido): string {
    return p.itens.map((i) => `${i.quantidade}× ${i.pratoNome}`).join(' · ');
  }
}
