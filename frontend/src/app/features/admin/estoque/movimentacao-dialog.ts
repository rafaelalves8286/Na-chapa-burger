import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { EstoqueItem, MotivoMovimentacao, TipoMovimentacao } from '../../../core/models';
import { AdminEstoqueService } from '../../../core/services/admin-estoque.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

const MOTIVOS: Record<'ENTRADA' | 'SAIDA', { valor: MotivoMovimentacao; rotulo: string }[]> = {
  ENTRADA: [
    { valor: 'COMPRA', rotulo: 'Compra / recebimento' },
    { valor: 'AJUSTE', rotulo: 'Ajuste de inventário' },
  ],
  SAIDA: [
    { valor: 'DESPERDICIO', rotulo: 'Desperdício' },
    { valor: 'VENCIMENTO', rotulo: 'Vencimento' },
    { valor: 'QUEBRA', rotulo: 'Quebra' },
    { valor: 'USO_INTERNO', rotulo: 'Uso interno' },
    { valor: 'AJUSTE', rotulo: 'Ajuste de inventário' },
  ],
};

/** Lançamento manual de estoque: entrada (recebeu) ou baixa (perda/ajuste). */
@Component({
  selector: 'app-movimentacao-dialog',
  imports: [ReactiveFormsModule, DecimalPipe, MatButtonModule, MatButtonToggleModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Movimentar estoque</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div mat-dialog-content class="corpo">
        @if (erro()) { <div class="erro-box"><mat-icon>error</mat-icon> {{ erro() }}</div> }
        <div class="info">
          <strong>{{ item.nome }}</strong>
          <span class="muted">Saldo atual: {{ item.saldo | number: '1.0-3' }} {{ item.unidade }}</span>
        </div>

        <mat-button-toggle-group formControlName="tipo" (change)="aoTrocarTipo()" aria-label="Tipo">
          <mat-button-toggle value="ENTRADA"><mat-icon>add</mat-icon> Entrada</mat-button-toggle>
          <mat-button-toggle value="SAIDA"><mat-icon>remove</mat-icon> Baixa</mat-button-toggle>
        </mat-button-toggle-group>

        <mat-form-field appearance="outline">
          <mat-label>Motivo</mat-label>
          <mat-select formControlName="motivo">
            @for (m of motivos(); track m.valor) { <mat-option [value]="m.valor">{{ m.rotulo }}</mat-option> }
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Quantidade ({{ item.unidade }})</mat-label>
          <input matInput type="number" min="0.001" step="0.001" formControlName="quantidade" />
          @if (form.controls.quantidade.touched && form.controls.quantidade.invalid) { <mat-error>Informe a quantidade</mat-error> }
        </mat-form-field>

        @if (form.controls.tipo.value === 'ENTRADA') {
          <mat-form-field appearance="outline">
            <mat-label>Custo unitário (opcional)</mat-label>
            <input matInput type="number" min="0" step="0.0001" formControlName="custoUnitario" />
            <mat-hint>Vazio = mantém o custo atual do ingrediente</mat-hint>
          </mat-form-field>
        }

        <div class="previa" [class.neg]="form.controls.tipo.value === 'SAIDA'">
          Saldo após: <strong>{{ saldoPrevisto() | number: '1.0-3' }} {{ item.unidade }}</strong>
        </div>
      </div>
      <div mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Cancelar</button>
        <button mat-flat-button class="btn-ember" type="submit" [disabled]="salvando()">
          @if (salvando()) { <mat-spinner diameter="22" /> } @else { Lançar }
        </button>
      </div>
    </form>
  `,
  styles: `
    :host { display: block; }
    .corpo { display: flex; flex-direction: column; gap: 12px; padding-top: 6px; min-width: 340px; }
    .corpo mat-form-field { width: 100%; }
    .info { display: flex; flex-direction: column; }
    .info strong { font-size: 1.05rem; }
    mat-button-toggle-group { width: 100%; }
    mat-button-toggle { flex: 1; }
    .previa { padding: 10px 14px; border-radius: 10px; background: #0d0d0d; border: 1px solid var(--bb-line); }
    .previa strong { color: var(--bb-lime); }
    .previa.neg strong { color: #ff5a4d; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
  `,
})
export class MovimentacaoDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminEstoqueService);
  protected readonly ref = inject(MatDialogRef<MovimentacaoDialog>);
  private readonly data = inject<{ item: EstoqueItem }>(MAT_DIALOG_DATA);

  protected readonly item = this.data.item;
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    tipo: ['ENTRADA' as TipoMovimentacao, Validators.required],
    motivo: ['COMPRA' as MotivoMovimentacao, Validators.required],
    quantidade: [0, [Validators.required, Validators.min(0.001)]],
    custoUnitario: [null as number | null],
  });

  private readonly tipoSig = signal<'ENTRADA' | 'SAIDA'>('ENTRADA');
  private readonly qtdSig = signal(0);
  protected readonly motivos = computed(() => MOTIVOS[this.tipoSig()]);
  protected readonly saldoPrevisto = computed(() => {
    const q = Number(this.qtdSig()) || 0;
    return this.tipoSig() === 'ENTRADA' ? this.item.saldo + q : this.item.saldo - q;
  });

  constructor() {
    this.form.controls.quantidade.valueChanges.subscribe((v) => this.qtdSig.set(Number(v) || 0));
  }

  protected aoTrocarTipo(): void {
    const tipo = this.form.controls.tipo.value as 'ENTRADA' | 'SAIDA';
    this.tipoSig.set(tipo);
    this.form.controls.motivo.setValue(MOTIVOS[tipo][0].valor);
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.salvando.set(true);
    this.erro.set(null);
    this.service
      .movimentar(this.item.ingredienteId, {
        tipo: v.tipo,
        motivo: v.motivo,
        quantidade: Number(v.quantidade),
        custoUnitario: v.custoUnitario != null && v.custoUnitario !== ('' as unknown) ? Number(v.custoUnitario) : null,
      })
      .subscribe({
        next: (i) => this.ref.close(i),
        error: (e) => { this.erro.set(mensagemDeErro(e)); this.salvando.set(false); },
      });
  }
}
