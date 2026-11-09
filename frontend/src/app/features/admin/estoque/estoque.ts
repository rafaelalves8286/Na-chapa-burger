import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { EstoqueItem } from '../../../core/models';
import { AdminEstoqueService } from '../../../core/services/admin-estoque.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';
import { IngredienteFormDialog } from './ingrediente-form-dialog';
import { MovimentacaoDialog } from './movimentacao-dialog';

/** Bloco 6/8 — Estoque: saldo atual de cada ingrediente (derivado dos movimentos) e alerta de mínimo. */
@Component({
  selector: 'app-estoque',
  imports: [CurrencyPipe, DecimalPipe, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <div class="cabecalho">
      <div>
        <h1 class="page-title">Estoque</h1>
        <p class="page-sub">Saldo atual de cada ingrediente. Cai quando um pedido é confirmado e volta se for cancelado.</p>
      </div>
      <div class="acoes-topo">
        <button mat-stroked-button (click)="carregar()" [disabled]="carregando()">
          <mat-icon>refresh</mat-icon> Atualizar
        </button>
        <button mat-flat-button class="btn-ember" (click)="novoIngrediente()">
          <mat-icon>add</mat-icon> Novo ingrediente
        </button>
      </div>
    </div>

    @if (alertas() > 0) {
      <div class="faixa-alerta"><mat-icon>warning</mat-icon> {{ alertas() }} ingrediente(s) abaixo do estoque mínimo.</div>
    }

    @if (carregando()) {
      <div class="centered"><mat-spinner diameter="36" /></div>
    } @else {
      <div class="tabela">
        <div class="th linha">
          <span>Ingrediente</span><span class="dir">Saldo</span><span class="dir">Mínimo</span>
          <span class="dir">Custo un.</span><span class="cen">Situação</span><span class="cen">Ações</span>
        </div>
        @for (i of itens(); track i.ingredienteId) {
          <div class="tr linha" [class.alerta]="i.abaixoMinimo" [class.inativo]="i.status !== 'ATIVO'">
            <div>
              <strong>{{ i.nome }}</strong>@if (i.status !== 'ATIVO') { <small class="tag-inativo">inativo</small> }
              <br /><small class="muted">{{ i.sku }}</small>
            </div>
            <span class="dir saldo">{{ i.saldo | number: '1.0-3' }} <small class="muted">{{ i.unidade }}</small></span>
            <span class="dir muted">{{ i.estoqueMinimo | number: '1.0-3' }}</span>
            <span class="dir muted">{{ i.custoUnitario | currency: 'BRL' }}</span>
            <span class="cen">
              @if (i.status !== 'ATIVO') {
                <span class="chip">—</span>
              } @else {
                <span class="chip" [class.chip-ok]="!i.abaixoMinimo" [class.chip-erro]="i.abaixoMinimo">
                  {{ i.abaixoMinimo ? 'Repor' : 'OK' }}
                </span>
              }
            </span>
            <span class="cen acoes">
              <button mat-icon-button matTooltip="Entrada / baixa" aria-label="Movimentar" (click)="movimentar(i)"><mat-icon>swap_vert</mat-icon></button>
              <button mat-icon-button matTooltip="Editar ingrediente" aria-label="Editar" (click)="editar(i)"><mat-icon>edit</mat-icon></button>
            </span>
          </div>
        } @empty {
          <p class="vazio">Nenhum ingrediente cadastrado.</p>
        }
      </div>
    }
  `,
  styles: `
    .cabecalho { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
    .faixa-alerta { display: flex; align-items: center; gap: 8px; margin: 10px 0 2px; padding: 10px 14px; border-radius: 10px;
      background: rgb(255 90 77 / 12%); color: #ff5a4d; border: 1px solid rgb(255 90 77 / 30%); font-size: .9rem; }
    .tabela { border: 1px solid var(--bb-line); border-radius: 12px; overflow: hidden; margin-top: 16px; }
    .th, .tr { display: grid; gap: 10px; align-items: center; padding: 12px 14px; }
    .linha { grid-template-columns: 2.2fr 1.1fr 0.9fr 1fr 0.9fr 1fr; }
    .th { background: #0c0c0c; color: var(--bb-muted); font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 700; }
    .tr { border-top: 1px solid var(--bb-line); }
    .tr:hover { background: rgb(255 255 255 / 3%); }
    .tr.alerta { background: rgb(255 90 77 / 7%); }
    .dir { text-align: right; } .cen { text-align: center; }
    .saldo { font-weight: 700; }
    .acoes-topo { display: flex; gap: 10px; }
    .acoes { display: inline-flex; justify-content: center; }
    .acoes mat-icon { color: var(--bb-muted); }
    .acoes button:hover mat-icon { color: var(--bb-lime); }
    .tr.inativo { opacity: .55; }
    .tag-inativo { margin-left: 6px; font-size: .7rem; color: var(--bb-muted); border: 1px solid var(--bb-line); border-radius: 6px; padding: 1px 6px; }
    .vazio { text-align: center; color: var(--bb-muted); padding: 28px 0; margin: 0; }
    .centered { display: grid; place-items: center; padding: 40px 0; }
    @media (max-width: 760px) {
      .linha { grid-template-columns: 1.6fr 1fr 0.9fr 1fr; }
      .linha span:nth-child(3), .tr.linha span:nth-child(3),
      .linha span:nth-child(4), .tr.linha span:nth-child(4) { display: none; }
    }
  `,
})
export class Estoque implements OnInit {
  private readonly service = inject(AdminEstoqueService);
  private readonly notify = inject(NotifyService);
  private readonly dialog = inject(MatDialog);

  protected readonly itens = signal<EstoqueItem[]>([]);
  protected readonly carregando = signal(true);
  protected readonly alertas = computed(() => this.itens().filter((i) => i.abaixoMinimo).length);

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.service.listar().subscribe({
      next: (lista) => { this.itens.set(lista); this.carregando.set(false); },
      error: (e) => { this.carregando.set(false); this.notify.erro(mensagemDeErro(e)); },
    });
  }

  protected novoIngrediente(): void {
    this.dialog
      .open(IngredienteFormDialog, { autoFocus: false, width: 'min(560px, 94vw)' })
      .afterClosed()
      .subscribe((salvo) => { if (salvo) { this.notify.sucesso('Ingrediente cadastrado.'); this.carregar(); } });
  }

  protected editar(i: EstoqueItem): void {
    this.dialog
      .open(IngredienteFormDialog, { data: { item: i }, autoFocus: false, width: 'min(560px, 94vw)' })
      .afterClosed()
      .subscribe((salvo) => { if (salvo) { this.notify.sucesso('Ingrediente atualizado.'); this.carregar(); } });
  }

  protected movimentar(i: EstoqueItem): void {
    this.dialog
      .open(MovimentacaoDialog, { data: { item: i }, autoFocus: false })
      .afterClosed()
      .subscribe((feito) => { if (feito) { this.notify.sucesso('Estoque atualizado.'); this.carregar(); } });
  }
}
