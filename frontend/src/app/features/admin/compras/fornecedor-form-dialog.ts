import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Fornecedor } from '../../../core/models';
import { AdminComprasService } from '../../../core/services/admin-compras.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

/** Cadastrar/editar fornecedor (RF-020). */
@Component({
  selector: 'app-fornecedor-form-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title>{{ editando ? 'Editar fornecedor' : 'Novo fornecedor' }}</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div mat-dialog-content class="grid">
        @if (erro()) { <div class="erro-box col2"><mat-icon>error</mat-icon> {{ erro() }}</div> }
        <mat-form-field appearance="outline" class="col2">
          <mat-label>Razão social</mat-label>
          <input matInput formControlName="razaoSocial" maxlength="160" />
          @if (form.controls.razaoSocial.touched && form.controls.razaoSocial.invalid) { <mat-error>Informe a razão social</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>CNPJ</mat-label>
          <input matInput formControlName="cnpj" maxlength="18" placeholder="00.000.000/0001-00" />
          @if (form.controls.cnpj.touched && form.controls.cnpj.invalid) { <mat-error>Informe o CNPJ</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Telefone (opcional)</mat-label>
          <input matInput formControlName="telefone" maxlength="20" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>E-mail (opcional)</mat-label>
          <input matInput type="email" formControlName="email" maxlength="160" />
          @if (form.controls.email.touched && form.controls.email.invalid) { <mat-error>E-mail inválido</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Categorias de produtos (opcional)</mat-label>
          <input matInput formControlName="categoriasProdutos" maxlength="255" placeholder="Carnes, Pães..." />
        </mat-form-field>
        <mat-slide-toggle formControlName="ativo" color="primary" class="col2">Fornecedor ativo</mat-slide-toggle>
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
export class FornecedorFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminComprasService);
  protected readonly ref = inject(MatDialogRef<FornecedorFormDialog>);
  private readonly data = inject<{ fornecedor?: Fornecedor }>(MAT_DIALOG_DATA);

  protected readonly editando = !!this.data?.fornecedor;
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    razaoSocial: [this.data?.fornecedor?.razaoSocial ?? '', [Validators.required, Validators.maxLength(160)]],
    cnpj: [this.data?.fornecedor?.cnpj ?? '', [Validators.required, Validators.maxLength(18)]],
    telefone: [this.data?.fornecedor?.telefone ?? ''],
    email: [this.data?.fornecedor?.email ?? '', [Validators.email]],
    categoriasProdutos: [this.data?.fornecedor?.categoriasProdutos ?? ''],
    ativo: [this.data?.fornecedor ? this.data.fornecedor.status === 'ATIVO' : true],
  });

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      razaoSocial: v.razaoSocial.trim(),
      cnpj: v.cnpj.trim(),
      telefone: v.telefone?.trim() || null,
      email: v.email?.trim() || null,
      categoriasProdutos: v.categoriasProdutos?.trim() || null,
      status: v.ativo ? ('ATIVO' as const) : ('INATIVO' as const),
    };
    this.salvando.set(true);
    this.erro.set(null);
    const req$ = this.editando
      ? this.service.atualizarFornecedor(this.data.fornecedor!.id, payload)
      : this.service.criarFornecedor(payload);
    req$.subscribe({
      next: (f) => this.ref.close(f),
      error: (e) => { this.erro.set(mensagemDeErro(e)); this.salvando.set(false); },
    });
  }
}
