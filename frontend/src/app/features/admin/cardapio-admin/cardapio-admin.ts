import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Categoria, Prato, StatusPrato } from '../../../core/models';
import { AdminCardapioService } from '../../../core/services/admin-cardapio.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';
import { CategoriaFormDialog } from './categoria-form-dialog';
import { FichaDialog } from './ficha-dialog';
import { PratoFormDialog } from './prato-form-dialog';

const ROTULO_PRATO: Record<StatusPrato, string> = { ATIVO: 'Ativo', INATIVO: 'Inativo', PAUSADO: 'Pausado' };

/** Bloco 3: painel de cardápio (gerente/admin) — gerenciar pratos e categorias. */
@Component({
  selector: 'app-cardapio-admin',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTabsModule, MatTooltipModule],
  template: `
    <h1 class="page-title">Cardápio</h1>
    <p class="page-sub">Gerencie os pratos e as categorias do restaurante.</p>

    <mat-tab-group animationDuration="0ms" color="primary">
      <!-- ===== PRATOS ===== -->
      <mat-tab label="Pratos">
        <div class="aba">
          <div class="aba-topo">
            <span class="muted">{{ pratos().length }} prato(s)</span>
            <button mat-flat-button class="btn-ember" (click)="novoPrato()"><mat-icon>add</mat-icon> Novo prato</button>
          </div>

          @if (carregando()) {
            <div class="centered"><mat-spinner diameter="36" /></div>
          } @else {
            <div class="tabela">
              <div class="th linha-prato">
                <span>Prato</span><span>Categoria</span><span class="dir">Preço</span><span class="cen">Status</span><span class="cen">Ações</span>
              </div>
              @for (p of pratos(); track p.id) {
                <div class="tr linha-prato">
                  <div><strong>{{ p.nome }}</strong>@if (p.sabores) { <small class="muted"> · sabores</small> }</div>
                  <span class="muted">{{ p.categoriaNome }}</span>
                  <span class="dir price">{{ p.precoVenda | currency: 'BRL' }}</span>
                  <span class="cen"><span class="chip" [class.chip-ok]="p.status === 'ATIVO'" [class.chip-erro]="p.status === 'INATIVO'" [class.chip-andamento]="p.status === 'PAUSADO'">{{ rotulo(p.status) }}</span></span>
                  <span class="cen acoes">
                    <button mat-icon-button aria-label="Ficha técnica" matTooltip="Ficha técnica e custo" (click)="abrirFicha(p)"><mat-icon>receipt_long</mat-icon></button>
                    <button mat-icon-button aria-label="Editar" (click)="editarPrato(p)"><mat-icon>edit</mat-icon></button>
                    <button mat-icon-button [attr.aria-label]="p.status === 'ATIVO' ? 'Desativar' : 'Ativar'" (click)="togglePrato(p)">
                      <mat-icon>{{ p.status === 'ATIVO' ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                    </button>
                  </span>
                </div>
              } @empty {
                <p class="vazio">Nenhum prato cadastrado.</p>
              }
            </div>
          }
        </div>
      </mat-tab>

      <!-- ===== CATEGORIAS ===== -->
      <mat-tab label="Categorias">
        <div class="aba">
          <div class="aba-topo">
            <span class="muted">{{ categorias().length }} categoria(s)</span>
            <button mat-flat-button class="btn-ember" (click)="novaCategoria()"><mat-icon>add</mat-icon> Nova categoria</button>
          </div>
          <div class="tabela">
            <div class="th linha-cat">
              <span>Categoria</span><span class="cen">Ordem</span><span class="cen">Status</span><span class="cen">Ações</span>
            </div>
            @for (c of categorias(); track c.id) {
              <div class="tr linha-cat">
                <div><strong>{{ c.nome }}</strong>@if (c.descricao) { <br /><small class="muted">{{ c.descricao }}</small> }</div>
                <span class="cen muted">{{ c.ordem }}</span>
                <span class="cen"><span class="chip" [class.chip-ok]="c.status === 'ATIVO'" [class.chip-erro]="c.status === 'INATIVO'">{{ c.status === 'ATIVO' ? 'Ativa' : 'Inativa' }}</span></span>
                <span class="cen acoes">
                  <button mat-icon-button aria-label="Editar" (click)="editarCategoria(c)"><mat-icon>edit</mat-icon></button>
                  <button mat-icon-button [attr.aria-label]="c.status === 'ATIVO' ? 'Desativar' : 'Ativar'" (click)="toggleCategoria(c)">
                    <mat-icon>{{ c.status === 'ATIVO' ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                  </button>
                </span>
              </div>
            } @empty {
              <p class="vazio">Nenhuma categoria cadastrada.</p>
            }
          </div>
        </div>
      </mat-tab>
    </mat-tab-group>
  `,
  styles: `
    .aba { padding: 20px 2px; }
    .aba-topo { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .tabela { border: 1px solid var(--bb-line); border-radius: 12px; overflow: hidden; }
    .th, .tr { display: grid; gap: 10px; align-items: center; padding: 12px 14px; }
    .linha-prato { grid-template-columns: 2fr 1.3fr 1fr 0.9fr 1.3fr; }
    .linha-cat { grid-template-columns: 3fr 1fr 1fr 1fr; }
    .th { background: #0c0c0c; color: var(--bb-muted); font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 700; }
    .tr { border-top: 1px solid var(--bb-line); }
    .tr:hover { background: rgb(255 255 255 / 3%); }
    .dir { text-align: right; } .cen { text-align: center; }
    .acoes { display: inline-flex; justify-content: center; }
    .acoes mat-icon { color: var(--bb-muted); }
    .acoes button:hover mat-icon { color: var(--bb-lime); }
    .vazio { text-align: center; color: var(--bb-muted); padding: 28px 0; margin: 0; }
    @media (max-width: 680px) {
      .linha-prato { grid-template-columns: 1.6fr 1fr 1fr; }
      .linha-prato span:nth-child(2), .tr.linha-prato span:nth-child(2) { display: none; }
      .linha-cat { grid-template-columns: 2fr 1fr 1fr; }
      .linha-cat span:nth-child(2), .tr.linha-cat span:nth-child(2) { display: none; }
    }
  `,
})
export class CardapioAdmin implements OnInit {
  private readonly service = inject(AdminCardapioService);
  private readonly dialog = inject(MatDialog);
  private readonly notify = inject(NotifyService);

  protected readonly pratos = signal<Prato[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly carregando = signal(true);

  ngOnInit(): void {
    this.carregarCategorias();
    this.carregarPratos();
  }

  private carregarPratos(): void {
    this.carregando.set(true);
    this.service.listarPratos(0, 100).subscribe({
      next: (pg) => { this.pratos.set(pg.content); this.carregando.set(false); },
      error: (e) => { this.carregando.set(false); this.notify.erro(mensagemDeErro(e)); },
    });
  }

  private carregarCategorias(): void {
    this.service.listarCategorias().subscribe({
      next: (c) => this.categorias.set(c),
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }

  protected rotulo(s: StatusPrato): string {
    return ROTULO_PRATO[s];
  }

  // ----- Pratos -----
  protected novoPrato(): void {
    if (!this.categorias().length) {
      this.notify.erro('Crie uma categoria antes de cadastrar pratos.');
      return;
    }
    this.abrirPrato(undefined);
  }

  protected editarPrato(p: Prato): void {
    this.abrirPrato(p);
  }

  private abrirPrato(prato?: Prato): void {
    this.dialog
      .open(PratoFormDialog, { data: { prato, categorias: this.categorias().filter((c) => c.status === 'ATIVO') }, autoFocus: false, width: 'min(640px, 94vw)' })
      .afterClosed()
      .subscribe((salvo) => { if (salvo) this.carregarPratos(); });
  }

  protected abrirFicha(p: Prato): void {
    this.dialog
      .open(FichaDialog, { data: { prato: p }, autoFocus: false, width: 'min(760px, 96vw)' })
      .afterClosed()
      .subscribe((salvo) => { if (salvo) this.carregarPratos(); });
  }

  protected togglePrato(p: Prato): void {
    const novo: StatusPrato = p.status === 'ATIVO' ? 'INATIVO' : 'ATIVO';
    this.service.mudarStatusPrato(p.id, novo).subscribe({
      next: () => { this.notify.sucesso(`"${p.nome}" agora está ${novo === 'ATIVO' ? 'ativo' : 'inativo'}.`); this.carregarPratos(); },
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }

  // ----- Categorias -----
  protected novaCategoria(): void {
    this.abrirCategoria(undefined);
  }

  protected editarCategoria(c: Categoria): void {
    this.abrirCategoria(c);
  }

  private abrirCategoria(categoria?: Categoria): void {
    this.dialog
      .open(CategoriaFormDialog, { data: { categoria }, autoFocus: false, width: 'min(440px, 92vw)' })
      .afterClosed()
      .subscribe((salvo) => { if (salvo) this.carregarCategorias(); });
  }

  protected toggleCategoria(c: Categoria): void {
    const status = c.status === 'ATIVO' ? ('INATIVO' as const) : ('ATIVO' as const);
    this.service.atualizarCategoria(c.id, { nome: c.nome, descricao: c.descricao, ordem: c.ordem, status }).subscribe({
      next: () => { this.notify.sucesso(`"${c.nome}" agora está ${status === 'ATIVO' ? 'ativa' : 'inativa'}.`); this.carregarCategorias(); },
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }
}
