import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Compra, Fornecedor, StatusCompra } from '../../../core/models';
import { AdminComprasService } from '../../../core/services/admin-compras.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';
import { CompraFormDialog } from './compra-form-dialog';
import { FornecedorFormDialog } from './fornecedor-form-dialog';

const ROTULO_STATUS: Record<StatusCompra, string> = {
  RASCUNHO: 'Rascunho', ENVIADO: 'Enviado', RECEBIDO: 'Recebido', CANCELADO: 'Cancelado',
};

/** Bloco 7 — Fornecedores e compras. Compras recebidas alimentam o estoque. */
@Component({
  selector: 'app-compras',
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTabsModule, MatTooltipModule],
  template: `
    <h1 class="page-title">Fornecedores e compras</h1>
    <p class="page-sub">Cadastre fornecedores e registre compras — ao receber, o estoque sobe automaticamente.</p>

    <mat-tab-group animationDuration="0ms" color="primary">
      <!-- ===== COMPRAS ===== -->
      <mat-tab label="Compras">
        <div class="aba">
          <div class="aba-topo">
            <span class="muted">{{ compras().length }} compra(s)</span>
            <button mat-flat-button class="btn-ember" (click)="novaCompra()" [disabled]="!temFornecedor()"><mat-icon>add_shopping_cart</mat-icon> Nova compra</button>
          </div>
          @if (!temFornecedor()) { <p class="aviso">Cadastre um fornecedor na outra aba antes de registrar uma compra.</p> }

          @if (carregandoCompras()) {
            <div class="centered"><mat-spinner diameter="36" /></div>
          } @else {
            <div class="tabela">
              <div class="th linha-compra"><span>Fornecedor</span><span>Data</span><span class="dir">Itens</span><span class="dir">Total</span><span class="cen">Status</span><span class="cen">Ações</span></div>
              @for (c of compras(); track c.id) {
                <div class="tr linha-compra">
                  <div><strong>{{ c.fornecedorNome }}</strong></div>
                  <span class="muted">{{ c.createdAt | date: 'dd/MM/yy HH:mm' }}</span>
                  <span class="dir muted">{{ c.itens.length }}</span>
                  <span class="dir price">{{ c.valorTotal | currency: 'BRL' }}</span>
                  <span class="cen"><span class="chip" [class]="'st-' + c.status.toLowerCase()">{{ rotulo(c.status) }}</span></span>
                  <span class="cen acoes">
                    @if (c.status === 'RASCUNHO' || c.status === 'ENVIADO') {
                      <button mat-icon-button matTooltip="Receber (dá entrada no estoque)" aria-label="Receber" (click)="receber(c)"><mat-icon>inventory</mat-icon></button>
                      <button mat-icon-button matTooltip="Cancelar" aria-label="Cancelar" (click)="cancelar(c)"><mat-icon>close</mat-icon></button>
                    } @else {
                      <span class="muted">—</span>
                    }
                  </span>
                </div>
              } @empty {
                <p class="vazio">Nenhuma compra registrada.</p>
              }
            </div>
          }
        </div>
      </mat-tab>

      <!-- ===== FORNECEDORES ===== -->
      <mat-tab label="Fornecedores">
        <div class="aba">
          <div class="aba-topo">
            <span class="muted">{{ fornecedores().length }} fornecedor(es)</span>
            <button mat-flat-button class="btn-ember" (click)="novoFornecedor()"><mat-icon>add</mat-icon> Novo fornecedor</button>
          </div>
          @if (carregandoForn()) {
            <div class="centered"><mat-spinner diameter="36" /></div>
          } @else {
            <div class="tabela">
              <div class="th linha-forn"><span>Razão social</span><span>CNPJ</span><span>Contato</span><span class="cen">Status</span><span class="cen">Ações</span></div>
              @for (f of fornecedores(); track f.id) {
                <div class="tr linha-forn" [class.inativo]="f.status !== 'ATIVO'">
                  <div><strong>{{ f.razaoSocial }}</strong>@if (f.categoriasProdutos) { <br /><small class="muted">{{ f.categoriasProdutos }}</small> }</div>
                  <span class="muted">{{ f.cnpj }}</span>
                  <span class="muted contato">{{ f.telefone || f.email || '—' }}</span>
                  <span class="cen"><span class="chip" [class.chip-ok]="f.status === 'ATIVO'" [class.chip-erro]="f.status !== 'ATIVO'">{{ f.status === 'ATIVO' ? 'Ativo' : 'Inativo' }}</span></span>
                  <span class="cen acoes">
                    <button mat-icon-button matTooltip="Editar" aria-label="Editar" (click)="editarFornecedor(f)"><mat-icon>edit</mat-icon></button>
                    <button mat-icon-button [matTooltip]="f.status === 'ATIVO' ? 'Inativar' : 'Ativar'" [attr.aria-label]="f.status === 'ATIVO' ? 'Inativar' : 'Ativar'" (click)="toggleFornecedor(f)">
                      <mat-icon>{{ f.status === 'ATIVO' ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                    </button>
                  </span>
                </div>
              } @empty {
                <p class="vazio">Nenhum fornecedor cadastrado.</p>
              }
            </div>
          }
        </div>
      </mat-tab>
    </mat-tab-group>
  `,
  styles: `
    .aba { padding: 20px 2px; }
    .aba-topo { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .aviso { color: #f4c430; margin: 0 0 12px; }
    .tabela { border: 1px solid var(--bb-line); border-radius: 12px; overflow: hidden; }
    .th, .tr { display: grid; gap: 10px; align-items: center; padding: 12px 14px; }
    .linha-compra { grid-template-columns: 1.8fr 1.3fr 0.7fr 1fr 1fr 1fr; }
    .linha-forn { grid-template-columns: 2fr 1.4fr 1.4fr 0.9fr 1fr; }
    .th { background: #0c0c0c; color: var(--bb-muted); font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 700; }
    .tr { border-top: 1px solid var(--bb-line); }
    .tr:hover { background: rgb(255 255 255 / 3%); }
    .tr.inativo { opacity: .55; }
    .dir { text-align: right; } .cen { text-align: center; }
    .price { font-weight: 700; }
    .contato { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .acoes { display: inline-flex; justify-content: center; }
    .acoes mat-icon { color: var(--bb-muted); }
    .acoes button:hover mat-icon { color: var(--bb-lime); }
    .chip { font-size: .74rem; padding: 3px 10px; border-radius: 999px; background: #161616; border: 1px solid var(--bb-line); }
    .st-recebido { color: #35d07f; border-color: rgb(53 208 127 / 40%); }
    .st-cancelado { color: #ff5a4d; border-color: rgb(255 90 77 / 40%); }
    .st-rascunho, .st-enviado { color: #f4c430; border-color: rgb(244 196 48 / 40%); }
    .vazio { text-align: center; color: var(--bb-muted); padding: 28px 0; margin: 0; }
    .centered { display: grid; place-items: center; padding: 40px 0; }
    @media (max-width: 760px) {
      .linha-compra { grid-template-columns: 1.4fr 1fr 1fr; }
      .linha-compra span:nth-child(2), .tr.linha-compra span:nth-child(2),
      .linha-compra span:nth-child(3), .tr.linha-compra span:nth-child(3) { display: none; }
      .linha-forn { grid-template-columns: 1.6fr 1fr 1fr; }
      .linha-forn span:nth-child(2), .tr.linha-forn span:nth-child(2),
      .linha-forn span:nth-child(3), .tr.linha-forn span:nth-child(3) { display: none; }
    }
  `,
})
export class Compras implements OnInit {
  private readonly service = inject(AdminComprasService);
  private readonly notify = inject(NotifyService);
  private readonly dialog = inject(MatDialog);

  protected readonly compras = signal<Compra[]>([]);
  protected readonly fornecedores = signal<Fornecedor[]>([]);
  protected readonly carregandoCompras = signal(true);
  protected readonly carregandoForn = signal(true);

  ngOnInit(): void {
    this.carregarFornecedores();
    this.carregarCompras();
  }

  protected rotulo(s: StatusCompra): string {
    return ROTULO_STATUS[s];
  }

  protected temFornecedor(): boolean {
    return this.fornecedores().some((f) => f.status === 'ATIVO');
  }

  // ----- Compras -----
  protected novaCompra(): void {
    this.dialog.open(CompraFormDialog, { autoFocus: false, width: 'min(720px, 96vw)' })
      .afterClosed().subscribe((c) => { if (c) { this.notify.sucesso('Compra registrada como rascunho.'); this.carregarCompras(); } });
  }

  protected receber(c: Compra): void {
    this.service.receberCompra(c.id).subscribe({
      next: () => { this.notify.sucesso('Compra recebida — estoque atualizado.'); this.carregarCompras(); },
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }

  protected cancelar(c: Compra): void {
    this.service.cancelarCompra(c.id).subscribe({
      next: () => { this.notify.sucesso('Compra cancelada.'); this.carregarCompras(); },
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }

  // ----- Fornecedores -----
  protected novoFornecedor(): void {
    this.abrirFornecedor(undefined);
  }
  protected editarFornecedor(f: Fornecedor): void {
    this.abrirFornecedor(f);
  }
  private abrirFornecedor(fornecedor?: Fornecedor): void {
    this.dialog.open(FornecedorFormDialog, { data: { fornecedor }, autoFocus: false, width: 'min(560px, 94vw)' })
      .afterClosed().subscribe((salvo) => { if (salvo) { this.notify.sucesso('Fornecedor salvo.'); this.carregarFornecedores(); } });
  }
  protected toggleFornecedor(f: Fornecedor): void {
    const status = f.status === 'ATIVO' ? ('INATIVO' as const) : ('ATIVO' as const);
    this.service.mudarStatusFornecedor(f.id, status).subscribe({
      next: () => { this.notify.sucesso(`"${f.razaoSocial}" agora está ${status === 'ATIVO' ? 'ativo' : 'inativo'}.`); this.carregarFornecedores(); },
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }

  private carregarCompras(): void {
    this.carregandoCompras.set(true);
    this.service.listarCompras().subscribe({
      next: (l) => { this.compras.set(l); this.carregandoCompras.set(false); },
      error: (e) => { this.carregandoCompras.set(false); this.notify.erro(mensagemDeErro(e)); },
    });
  }
  private carregarFornecedores(): void {
    this.carregandoForn.set(true);
    this.service.listarFornecedores().subscribe({
      next: (l) => { this.fornecedores.set(l); this.carregandoForn.set(false); },
      error: (e) => { this.carregandoForn.set(false); this.notify.erro(mensagemDeErro(e)); },
    });
  }
}
