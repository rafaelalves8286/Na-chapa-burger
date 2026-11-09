import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DashboardResumo } from '../../../core/models';
import { AdminDashboardService } from '../../../core/services/admin-dashboard.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

/** Bloco 9 — Painel financeiro do admin: faturamento, CMV, margem, vendas por dia e mais vendidos. */
@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, MatButtonToggleModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="cabecalho">
      <div>
        <h1 class="page-title">Olá, {{ auth.usuario()?.nome }}!</h1>
        <p class="page-sub">Resumo financeiro — últimos {{ periodo() }} dias.</p>
      </div>
      <mat-button-toggle-group [value]="periodo()" (change)="trocarPeriodo($event.value)" aria-label="Período">
        <mat-button-toggle [value]="7">7 dias</mat-button-toggle>
        <mat-button-toggle [value]="30">30 dias</mat-button-toggle>
        <mat-button-toggle [value]="90">90 dias</mat-button-toggle>
      </mat-button-toggle-group>
    </div>

    @if (carregando()) {
      <div class="centered"><mat-spinner diameter="36" /></div>
    } @else if (dados(); as d) {
      <!-- KPIs -->
      <div class="kpis">
        <div class="kpi destaque">
          <span class="rot">Faturamento</span>
          <strong>{{ d.faturamento | currency: 'BRL' }}</strong>
          <small class="muted">{{ d.pedidos }} pedido(s)</small>
        </div>
        <div class="kpi">
          <span class="rot">Ticket médio</span>
          <strong>{{ d.ticketMedio | currency: 'BRL' }}</strong>
        </div>
        <div class="kpi">
          <span class="rot">Custo dos insumos (CMV)</span>
          <strong>{{ d.cmv | currency: 'BRL' }}</strong>
        </div>
        <div class="kpi">
          <span class="rot">Lucro bruto</span>
          <strong [class.neg]="d.lucroBruto < 0">{{ d.lucroBruto | currency: 'BRL' }}</strong>
          <small class="muted">margem {{ d.margemPercent | number: '1.1-1' }}%</small>
        </div>
      </div>

      <!-- Vendas por dia -->
      <div class="cartao">
        <div class="cartao-topo"><h2>Vendas por dia</h2><span class="muted">pico {{ maxDia() | currency: 'BRL' }}</span></div>
        @if (temVendas()) {
          <div class="grafico">
            @for (v of d.vendasPorDia; track v.data) {
              <div class="col" [title]="(v.data | date: 'dd/MM') + ' — ' + (v.total | currency: 'BRL') + ' (' + v.pedidos + ' pedido(s))'">
                <div class="barra" [style.height.%]="altura(v.total)"></div>
              </div>
            }
          </div>
          <div class="eixo"><span>{{ d.desde | date: 'dd/MM' }}</span><span>hoje</span></div>
        } @else {
          <p class="vazio">Sem vendas no período.</p>
        }
      </div>

      <!-- Mais vendidos -->
      <div class="cartao">
        <div class="cartao-topo"><h2>Mais vendidos</h2></div>
        @if (d.topItens.length) {
          <div class="ranking">
            @for (it of d.topItens; track it.prato; let i = $index) {
              <div class="rank-linha">
                <span class="pos">{{ i + 1 }}</span>
                <div class="rank-info">
                  <div class="rank-nome"><strong>{{ it.prato }}</strong><span class="muted">{{ it.quantidade }} un · {{ it.total | currency: 'BRL' }}</span></div>
                  <div class="rank-barra"><div class="rank-fill" [style.width.%]="larguraRank(it.quantidade)"></div></div>
                </div>
              </div>
            }
          </div>
        } @else {
          <p class="vazio">Nenhum item vendido no período.</p>
        }
      </div>
    }
  `,
  styles: `
    .cabecalho { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .centered { display: grid; place-items: center; padding: 50px 0; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 18px 0; }
    .kpi { border: 1px solid var(--bb-line); border-radius: 14px; padding: 16px 18px; background: #0d0d0d; display: flex; flex-direction: column; gap: 4px; }
    .kpi.destaque { border-color: var(--bb-lime); box-shadow: inset 0 0 0 1px rgb(200 255 0 / 25%); }
    .kpi .rot { font-size: .74rem; color: var(--bb-muted); text-transform: uppercase; letter-spacing: .04em; }
    .kpi strong { font-size: 1.5rem; }
    .kpi.destaque strong { color: var(--bb-lime); }
    .kpi strong.neg { color: #ff5a4d; }
    .cartao { border: 1px solid var(--bb-line); border-radius: 14px; padding: 18px; margin-bottom: 16px; background: #0b0b0b; }
    .cartao-topo { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14px; }
    .cartao-topo h2 { font-size: 1.05rem; margin: 0; }
    .grafico { display: flex; align-items: flex-end; gap: 3px; height: 180px; }
    .col { flex: 1; height: 100%; display: flex; align-items: flex-end; }
    .barra { width: 100%; min-height: 2px; background: linear-gradient(180deg, var(--bb-lime), #8bbf00); border-radius: 3px 3px 0 0; transition: height .2s; }
    .eixo { display: flex; justify-content: space-between; color: var(--bb-muted); font-size: .75rem; margin-top: 8px; }
    .vazio { color: var(--bb-muted); text-align: center; padding: 24px 0; margin: 0; }
    .ranking { display: flex; flex-direction: column; gap: 12px; }
    .rank-linha { display: flex; align-items: center; gap: 12px; }
    .pos { width: 26px; height: 26px; flex: none; display: grid; place-items: center; border-radius: 50%; background: #161616; border: 1px solid var(--bb-line); font-weight: 700; font-size: .85rem; }
    .rank-info { flex: 1; min-width: 0; }
    .rank-nome { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 4px; }
    .rank-nome .muted { font-size: .85rem; white-space: nowrap; }
    .rank-barra { height: 8px; background: #161616; border-radius: 5px; overflow: hidden; }
    .rank-fill { height: 100%; background: var(--bb-lime); border-radius: 5px; }
    @media (max-width: 860px) { .kpis { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 480px) { .kpis { grid-template-columns: 1fr; } }
  `,
})
export class Dashboard implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(AdminDashboardService);
  private readonly notify = inject(NotifyService);

  protected readonly periodo = signal(30);
  protected readonly dados = signal<DashboardResumo | null>(null);
  protected readonly carregando = signal(true);

  protected readonly maxDia = computed(() =>
    Math.max(0, ...(this.dados()?.vendasPorDia.map((v) => v.total) ?? [0])),
  );
  protected readonly temVendas = computed(() => this.maxDia() > 0);
  private readonly maxQtd = computed(() =>
    Math.max(1, ...(this.dados()?.topItens.map((i) => i.quantidade) ?? [1])),
  );

  ngOnInit(): void {
    this.carregar();
  }

  protected trocarPeriodo(dias: number): void {
    this.periodo.set(dias);
    this.carregar();
  }

  protected altura(total: number): number {
    const max = this.maxDia();
    return max > 0 ? Math.max(2, (total / max) * 100) : 0;
  }

  protected larguraRank(qtd: number): number {
    return Math.max(4, (qtd / this.maxQtd()) * 100);
  }

  private carregar(): void {
    this.carregando.set(true);
    this.service.resumo(this.periodo()).subscribe({
      next: (d) => { this.dados.set(d); this.carregando.set(false); },
      error: (e) => { this.carregando.set(false); this.notify.erro(mensagemDeErro(e)); },
    });
  }
}
