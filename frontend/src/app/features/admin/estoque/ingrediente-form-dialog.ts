import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { EstoqueItem, UnidadeMedida } from '../../../core/models';
import { AdminEstoqueService } from '../../../core/services/admin-estoque.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

const UNIDADES: UnidadeMedida[] = ['G', 'ML', 'UN', 'KG', 'L'];

/** Cadastrar/editar ingrediente (RF-027). */
@Component({
  selector: 'app-ingrediente-form-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title>{{ editando ? 'Editar ingrediente' : 'Novo ingrediente' }}</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div mat-dialog-content class="grid">
        @if (erro()) { <div class="erro-box col2"><mat-icon>error</mat-icon> {{ erro() }}</div> }
        <mat-form-field appearance="outline" class="col2">
          <mat-label>Nome</mat-label>
          <input matInput formControlName="nome" maxlength="120" />
          @if (form.controls.nome.touched && form.controls.nome.invalid) { <mat-error>Informe o nome</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>SKU / código</mat-label>
          <input matInput formControlName="sku" maxlength="40" />
          @if (form.controls.sku.touched && form.controls.sku.invalid) { <mat-error>Informe o SKU</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Unidade padrão</mat-label>
          <mat-select formControlName="unidadePadrao">
            @for (u of unidades; track u) { <mat-option [value]="u">{{ u }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Estoque mínimo</mat-label>
          <input matInput type="number" min="0" step="0.001" formControlName="estoqueMinimo" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Custo unitário (R$)</mat-label>
          <input matInput type="number" min="0" step="0.0001" formControlName="custoUnitario" />
          <mat-hint>Por unidade padrão (ex.: por g)</mat-hint>
        </mat-form-field>
        <mat-slide-toggle formControlName="ativo" color="primary" class="col2">Ingrediente ativo</mat-slide-toggle>
      </div>
      <div mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Cancelar</button>
        <button mat-flat-button class="btn-ember" type="submit" [disabled]="salvando()">
          @if (salvando()) { <mat-spinner diameter="22" /> } @else { Salvar }
        </button>
      </div>
    </form>
  `,
  styles: `
    :host { display: block; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 14px; padding-top: 6px; }
    .grid mat-form-field { width: 100%; min-width: 0; }
    .col2 { grid-column: 1 / -1; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
    @media (max-width: 520px) { .grid { grid-template-columns: 1fr; } }
  `,
})
export class IngredienteFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminEstoqueService);
  protected readonly ref = inject(MatDialogRef<IngredienteFormDialog>);
  private readonly data = inject<{ item?: EstoqueItem }>(MAT_DIALOG_DATA);

  protected readonly unidades = UNIDADES;
  protected readonly editando = !!this.data?.item;
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nome: [this.data?.item?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
    sku: [this.data?.item?.sku ?? '', [Validators.required, Validators.maxLength(40)]],
    unidadePadrao: [this.data?.item?.unidade ?? ('G' as UnidadeMedida), Validators.required],
    estoqueMinimo: [this.data?.item?.estoqueMinimo ?? 0, [Validators.required, Validators.min(0)]],
    custoUnitario: [this.data?.item?.custoUnitario ?? 0, [Validators.required, Validators.min(0)]],
    ativo: [this.data?.item ? this.data.item.status === 'ATIVO' : true],
  });

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      nome: v.nome.trim(),
      sku: v.sku.trim(),
      unidadePadrao: v.unidadePadrao,
      estoqueMinimo: Number(v.estoqueMinimo),
      custoUnitario: Number(v.custoUnitario),
      status: v.ativo ? ('ATIVO' as const) : ('INATIVO' as const),
    };
    this.salvando.set(true);
    this.erro.set(null);
    const req$ = this.editando
      ? this.service.atualizarIngrediente(this.data.item!.ingredienteId, payload)
      : this.service.criarIngrediente(payload);
    req$.subscribe({
      next: (i) => this.ref.close(i),
      error: (e) => { this.erro.set(mensagemDeErro(e)); this.salvando.set(false); },
    });
  }
}
