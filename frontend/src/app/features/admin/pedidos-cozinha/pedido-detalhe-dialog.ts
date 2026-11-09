import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Pedido, ROTULO_STATUS, StatusPedido } from '../../../core/models';

/** Ficha completa do pedido para a cozinha (RF-020: detalhe). Abre a partir de um cartão do quadro. */
@Component({
  selector: 'app-pedido-detalhe-dialog',
  imports: [CurrencyPipe, DatePipe, MatButtonModule, MatDialogModule, MatIconModule],
  template: `
    <div class="cab">
      <div>
        <span class="muted">Pedido</span>
        <strong class="num">#{{ p.id }}</strong>
      </div>
      <span class="chip" [class.chip-ok]="p.status === 'FINALIZADO'" [class.chip-erro]="p.status === 'CANCELADO'"
            [class.chip-andamento]="p.status !== 'FINALIZADO' && p.status !== 'CANCELADO'">{{ rotulo(p.status) }}</span>
    </div>

    <div mat-dialog-content class="corpo">
      <div class="linha-info">
        <span><mat-icon inline>person</mat-icon> {{ p.clienteNome }}</span>
        <span><mat-icon inline>event</mat-icon> {{ p.createdAt | date: "dd/MM 'às' HH:mm" }}</span>
      </div>
      <p class="end"><mat-icon inline>place</mat-icon> {{ p.enderecoEntrega }}</p>

      @if (p.observacoes) {
        <div class="obs-geral"><mat-icon inline>sticky_note_2</mat-icon> <strong>Observação do pedido:</strong> {{ p.observacoes }}</div>
      }

      <h3 class="tit">Itens ({{ totalItens() }})</h3>
      <ul class="itens">
        @for (i of p.itens; track $index) {
          <li>
            <div class="i-cab">
              <span><span class="q">{{ i.quantidade }}×</span> {{ i.pratoNome }}</span>
              <span class="price">{{ i.precoUnitario * i.quantidade | currency: 'BRL' }}</span>
            </div>
            @if (i.observacoes) { <div class="i-obs"><mat-icon inline>tune</mat-icon> {{ i.observacoes }}</div> }
          </li>
        }
      </ul>

      <div class="total">
        <span>Total</span>
        <span class="price">{{ p.valorTotal | currency: 'BRL' }}</span>
      </div>

      @if (p.status === 'CANCELADO' && p.motivoCancelamento) {
        <div class="cancelado"><mat-icon inline>cancel</mat-icon> Cancelado: {{ p.motivoCancelamento }}</div>
      }
    </div>

    <div mat-dialog-actions align="end">
      <button mat-flat-button class="btn-ember" (click)="fechar()">Fechar</button>
    </div>
  `,
  styles: `
    :host { display: block; min-width: min(460px, 86vw); color: var(--bb-white); }
    .cab { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 24px 8px; }
    .num { font-family: 'Bricolage Grotesque Variable', sans-serif; font-size: 1.6rem; margin-left: 6px; }
    .corpo { padding: 0 24px; }
    .linha-info { display: flex; flex-wrap: wrap; gap: 8px 20px; color: rgb(255 255 255 / 85%); margin-bottom: 6px; }
    .linha-info mat-icon, .end mat-icon, .i-obs mat-icon, .obs-geral mat-icon, .cancelado mat-icon { font-size: 16px; width: 16px; height: 16px; vertical-align: -3px; }
    .end { color: var(--bb-muted); margin: 0 0 12px; }
    .obs-geral { background: rgb(255 217 138 / 10%); color: #ffd98a; border-radius: 8px; padding: 8px 10px; font-size: .9rem; margin-bottom: 12px; }
    .tit { font-size: 1rem; font-weight: 700; margin: 6px 0; }
    .itens { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
    .itens li { border-bottom: 1px dashed var(--bb-line); padding-bottom: 8px; }
    .i-cab { display: flex; justify-content: space-between; gap: 10px; }
    .i-cab .q { color: var(--bb-lime); font-weight: 700; }
    .i-obs { color: #ffd98a; font-size: .88rem; margin-top: 2px; }
    .total { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; font-weight: 700; font-size: 1.1rem; }
    .total .price { font-size: 1.4rem; }
    .cancelado { margin-top: 12px; color: #ff8a7d; }
  `,
})
export class PedidoDetalheDialog {
  protected readonly p = inject<Pedido>(MAT_DIALOG_DATA);
  private readonly ref = inject(MatDialogRef<PedidoDetalheDialog>);

  protected rotulo(s: StatusPedido): string {
    return ROTULO_STATUS[s];
  }

  protected totalItens(): number {
    return this.p.itens.reduce((t, i) => t + i.quantidade, 0);
  }

  protected fechar(): void {
    this.ref.close();
  }
}
