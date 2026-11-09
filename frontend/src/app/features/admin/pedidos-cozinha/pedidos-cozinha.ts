import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { interval } from 'rxjs';
import { CICLO_STATUS, Pedido, ROTULO_STATUS, StatusPedido } from '../../../core/models';
import { AdminPedidoService } from '../../../core/services/admin-pedido.service';
import { PedidoDetalheDialog } from './pedido-detalhe-dialog';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

interface Coluna {
  status: StatusPedido;
  label: string;
  icone: string;
}

const COLUNAS: Coluna[] = [
  { status: 'RECEBIDO', label: 'Recebidos', icone: 'inbox' },
  { status: 'CONFIRMADO', label: 'Confirmados', icone: 'thumb_up' },
  { status: 'EM_PREPARO', label: 'Em preparo', icone: 'local_fire_department' },
  { status: 'PRONTO', label: 'Prontos', icone: 'takeout_dining' },
  { status: 'SAIU_ENTREGA', label: 'Saiu p/ entrega', icone: 'delivery_dining' },
];

const ACAO: Record<string, string> = {
  RECEBIDO: 'Confirmar',
  CONFIRMADO: 'Iniciar preparo',
  EM_PREPARO: 'Marcar pronto',
  PRONTO: 'Saiu p/ entrega',
  SAIU_ENTREGA: 'Finalizar',
};

/** Bloco 5: tela visual da cozinha. Quadro de pedidos por status, com avanço e cancelamento. */
@Component({
  selector: 'app-pedidos-cozinha',
  imports: [CurrencyPipe, FormsModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="topo">
      <div>
        <h1 class="page-title">Cozinha</h1>
        <p class="page-sub">Pedidos ao vivo · atualiza sozinho a cada 10s</p>
      </div>
      <button mat-stroked-button class="btn-ghost" (click)="carregar(true)" [disabled]="carregando()">
        <mat-icon>refresh</mat-icon> Atualizar
      </button>
    </div>

    @if (carregando() && !pedidos().length) {
      <div class="centered"><mat-spinner diameter="40" /><span>Carregando pedidos…</span></div>
    } @else if (erro()) {
      <div class="centered">
        <mat-icon>cloud_off</mat-icon>
        <h2>Não foi possível carregar os pedidos</h2>
        <button mat-flat-button class="btn-ember" (click)="carregar(true)">Tentar de novo</button>
      </div>
    } @else {
      <div class="quadro">
        @for (col of colunas; track col.status) {
          @let lista = daColuna(col.status);
          <section class="coluna">
            <header class="col-head">
              <mat-icon>{{ col.icone }}</mat-icon>
              <span class="col-nome">{{ col.label }}</span>
              <span class="col-contagem">{{ lista.length }}</span>
            </header>

            <div class="col-corpo">
              @for (p of lista; track p.id) {
                <article class="pedido">
                  <div class="p-topo">
                    <strong class="p-id">#{{ p.id }}</strong>
                    <span class="p-dir">
                      <span class="p-tempo" [class.atrasado]="minutos(p) >= 30">{{ tempo(p) }}</span>
                      <button mat-icon-button class="p-info" aria-label="Ver detalhes do pedido" (click)="abrirDetalhes(p)"><mat-icon>info</mat-icon></button>
                    </span>
                  </div>
                  <div class="p-cliente"><mat-icon inline>person</mat-icon> {{ p.clienteNome }}</div>

                  <ul class="p-itens">
                    @for (i of p.itens; track $index) {
                      <li>
                        <span class="q">{{ i.quantidade }}×</span> {{ i.pratoNome }}
                        @if (i.observacoes) { <em class="obs">— {{ i.observacoes }}</em> }
                      </li>
                    }
                  </ul>

                  @if (p.observacoes) { <p class="p-obs"><mat-icon inline>sticky_note_2</mat-icon> {{ p.observacoes }}</p> }

                  <div class="p-rodape">
                    <span class="p-end"><mat-icon inline>place</mat-icon> {{ p.enderecoEntrega }}</span>
                    <span class="price">{{ p.valorTotal | currency: 'BRL' }}</span>
                  </div>

                  @if (cancelandoId() === p.id) {
                    <div class="cancelar-box">
                      <input [(ngModel)]="motivo" placeholder="Motivo do cancelamento" maxlength="200" />
                      <div class="row">
                        <button mat-flat-button color="warn" [disabled]="!motivo.trim() || agindo()" (click)="confirmarCancelar(p)">Cancelar pedido</button>
                        <button mat-button (click)="cancelandoId.set(null)">Voltar</button>
                      </div>
                    </div>
                  } @else {
                    <div class="p-acoes">
                      <button mat-flat-button class="btn-ember" [disabled]="agindo()" (click)="avancar(p)">
                        {{ acao(p.status) }} <mat-icon>arrow_forward</mat-icon>
                      </button>
                      @if (podeCancelar()) {
                        <button mat-icon-button aria-label="Cancelar pedido" [disabled]="agindo()" (click)="cancelandoId.set(p.id); motivo = ''">
                          <mat-icon>close</mat-icon>
                        </button>
                      }
                    </div>
                  }
                </article>
              } @empty {
                <p class="vazio">Nenhum pedido aqui.</p>
              }
            </div>
          </section>
        }
      </div>
    }
  `,
  styles: `
    .topo { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
    .btn-ghost { color: #fff; border-color: rgb(255 255 255 / 25%); }
    .quadro { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(280px, 1fr); gap: 16px; overflow-x: auto; padding-bottom: 12px; align-items: start; }
    .coluna { background: #0c0c0c; border: 1px solid var(--bb-line); border-radius: 14px; display: flex; flex-direction: column; min-height: 200px; }
    .col-head { display: flex; align-items: center; gap: 8px; padding: 14px 14px 12px; border-bottom: 1px solid var(--bb-line); position: sticky; top: 0; }
    .col-head mat-icon { color: var(--bb-lime); }
    .col-nome { font-weight: 700; }
    .col-contagem { margin-left: auto; background: rgb(200 255 0 / 14%); color: var(--bb-lime); font-weight: 700; min-width: 26px; height: 26px; border-radius: 999px; display: grid; place-items: center; padding: 0 8px; }
    .col-corpo { padding: 12px; display: flex; flex-direction: column; gap: 12px; }
    .vazio { color: var(--bb-muted); text-align: center; padding: 20px 0; margin: 0; font-size: .9rem; }

    .pedido { background: var(--bb-surface); border: 1px solid var(--bb-line); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
    .p-topo { display: flex; align-items: center; justify-content: space-between; }
    .p-id { font-family: 'Bricolage Grotesque Variable', sans-serif; font-size: 1.15rem; }
    .p-dir { display: inline-flex; align-items: center; gap: 2px; }
    .p-tempo { font-size: .82rem; color: var(--bb-muted); }
    .p-tempo.atrasado { color: #ff8a7d; font-weight: 700; }
    .p-info { width: 34px; height: 34px; color: var(--bb-muted); }
    .p-info:hover { color: var(--bb-lime); }
    .p-cliente { display: flex; align-items: center; gap: 4px; font-size: .9rem; color: rgb(255 255 255 / 85%); }
    .p-cliente mat-icon, .p-obs mat-icon, .p-end mat-icon { font-size: 16px; width: 16px; height: 16px; vertical-align: -3px; }
    .p-itens { list-style: none; margin: 2px 0; padding: 8px 0; border-top: 1px dashed var(--bb-line); border-bottom: 1px dashed var(--bb-line); display: flex; flex-direction: column; gap: 4px; }
    .p-itens .q { color: var(--bb-lime); font-weight: 700; }
    .p-itens .obs { color: var(--bb-muted); font-style: italic; font-size: .85rem; }
    .p-obs { margin: 0; font-size: .85rem; color: #ffd98a; background: rgb(255 217 138 / 10%); padding: 6px 8px; border-radius: 8px; }
    .p-rodape { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: .85rem; }
    .p-end { color: var(--bb-muted); display: inline-flex; align-items: center; gap: 2px; max-width: 70%; }
    .p-acoes { display: flex; align-items: center; gap: 6px; }
    .p-acoes .btn-ember { flex: 1; }
    .cancelar-box { display: flex; flex-direction: column; gap: 8px; }
    .cancelar-box input { background: #141414; border: 1px solid var(--bb-line); border-radius: 8px; color: #fff; padding: 10px; font: inherit; }
    .cancelar-box input:focus { outline: none; border-color: var(--bb-lime); }
    .cancelar-box .row { display: flex; gap: 6px; }
    @media (max-width: 700px) { .quadro { grid-auto-columns: 86vw; } }
  `,
})
export class PedidosCozinha implements OnInit {
  private readonly service = inject(AdminPedidoService);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);

  protected readonly colunas = COLUNAS;
  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal(false);
  protected readonly agindo = signal(false);
  protected readonly cancelandoId = signal<number | null>(null);
  protected motivo = '';

  protected readonly podeCancelar = computed(() => {
    const p = this.auth.perfil();
    return p === 'ADMIN' || p === 'GERENTE';
  });

  ngOnInit(): void {
    this.carregar(true);
    // Atualiza sozinho a cada 10s (a cozinha fica com a tela aberta).
    interval(10000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.carregar(false));
  }

  protected carregar(comSpinner: boolean): void {
    if (comSpinner) this.carregando.set(true);
    this.service.listar(null, 0, 200).subscribe({
      next: (pagina) => {
        this.pedidos.set(pagina.content);
        this.carregando.set(false);
        this.erro.set(false);
      },
      error: () => {
        this.carregando.set(false);
        if (!this.pedidos().length) this.erro.set(true);
      },
    });
  }

  protected daColuna(status: StatusPedido): Pedido[] {
    return this.pedidos().filter((p) => p.status === status);
  }

  protected abrirDetalhes(p: Pedido): void {
    this.dialog.open(PedidoDetalheDialog, { data: p, maxWidth: '96vw', autoFocus: false });
  }

  protected acao(status: StatusPedido): string {
    return ACAO[status] ?? 'Avançar';
  }

  protected avancar(p: Pedido): void {
    const proximo = CICLO_STATUS[CICLO_STATUS.indexOf(p.status) + 1];
    if (!proximo) return;
    this.agindo.set(true);
    this.service.mudarStatus(p.id, proximo).subscribe({
      next: (atualizado) => {
        this.aplicar(atualizado);
        this.agindo.set(false);
        this.notify.sucesso(`Pedido #${p.id}: ${ROTULO_STATUS[proximo]}`);
      },
      error: (e) => {
        this.agindo.set(false);
        this.notify.erro(mensagemDeErro(e));
        this.carregar(false);
      },
    });
  }

  protected confirmarCancelar(p: Pedido): void {
    this.agindo.set(true);
    this.service.cancelar(p.id, this.motivo).subscribe({
      next: (atualizado) => {
        this.cancelandoId.set(null);
        this.agindo.set(false);
        this.aplicar(atualizado);
        this.notify.sucesso(`Pedido #${p.id} cancelado`);
      },
      error: (e) => {
        this.agindo.set(false);
        this.notify.erro(mensagemDeErro(e));
      },
    });
  }

  /** Atualiza o pedido na lista; some do quadro se virou FINALIZADO/CANCELADO. */
  private aplicar(p: Pedido): void {
    const encerrado = p.status === 'FINALIZADO' || p.status === 'CANCELADO';
    this.pedidos.update((lista) =>
      encerrado ? lista.filter((x) => x.id !== p.id) : lista.map((x) => (x.id === p.id ? p : x)),
    );
  }

  protected minutos(p: Pedido): number {
    return Math.floor((Date.now() - new Date(p.createdAt).getTime()) / 60000);
  }

  protected tempo(p: Pedido): string {
    const m = this.minutos(p);
    if (m < 1) return 'agora';
    if (m < 60) return `há ${m} min`;
    const h = Math.floor(m / 60);
    return `há ${h}h${String(m % 60).padStart(2, '0')}`;
  }
}
