import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Categoria } from '../../../core/models';
import { AdminCardapioService } from '../../../core/services/admin-cardapio.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

/** Formulário de criar/editar categoria (RF-009). */
@Component({
  selector: 'app-categoria-form-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title>{{ editando ? 'Editar categoria' : 'Nova categoria' }}</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div mat-dialog-content class="stack">
        @if (erro()) { <div class="erro-box"><mat-icon>error</mat-icon> {{ erro() }}</div> }
        <mat-form-field appearance="outline">
          <mat-label>Nome</mat-label>
          <input matInput formControlName="nome" maxlength="80" />
          @if (form.controls.nome.touched && form.controls.nome.invalid) { <mat-error>Informe o nome</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Descrição (opcional)</mat-label>
          <input matInput formControlName="descricao" maxlength="255" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Ordem de exibição</mat-label>
          <input matInput type="number" formControlName="ordem" min="0" />
        </mat-form-field>
        <mat-slide-toggle formControlName="ativa" color="primary">Categoria ativa</mat-slide-toggle>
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
    .stack { display: flex; flex-direction: column; gap: 6px; padding-top: 6px; }
    .stack mat-form-field { width: 100%; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
  `,
})
export class CategoriaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminCardapioService);
  protected readonly ref = inject(MatDialogRef<CategoriaFormDialog>);
  private readonly data = inject<{ categoria?: Categoria }>(MAT_DIALOG_DATA);

  protected readonly editando = !!this.data?.categoria;
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nome: [this.data?.categoria?.nome ?? '', [Validators.required, Validators.maxLength(80)]],
    descricao: [this.data?.categoria?.descricao ?? ''],
    ordem: [this.data?.categoria?.ordem ?? 0, [Validators.min(0)]],
    ativa: [this.data?.categoria ? this.data.categoria.status === 'ATIVO' : true],
  });

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      nome: v.nome,
      descricao: v.descricao?.trim() || null,
      ordem: Number(v.ordem) || 0,
      status: v.ativa ? ('ATIVO' as const) : ('INATIVO' as const),
    };
    this.salvando.set(true);
    this.erro.set(null);
    const req$ = this.editando
      ? this.service.atualizarCategoria(this.data.categoria!.id, payload)
      : this.service.criarCategoria(payload);
    req$.subscribe({
      next: (c) => this.ref.close(c),
      error: (e) => {
        this.erro.set(mensagemDeErro(e));
        this.salvando.set(false);
      },
    });
  }
}
