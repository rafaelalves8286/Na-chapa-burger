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
import { Perfil, Usuario } from '../../../core/models';
import { AdminUsuarioService } from '../../../core/services/admin-usuario.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

const PERFIS: { valor: Perfil; rotulo: string }[] = [
  { valor: 'ADMIN', rotulo: 'Administrador' },
  { valor: 'GERENTE', rotulo: 'Gerente' },
  { valor: 'COZINHEIRO', rotulo: 'Cozinheiro' },
  { valor: 'CLIENTE', rotulo: 'Cliente' },
];

/** Cadastrar/editar usuário (RF-041). Na edição, senha vazia mantém a atual. */
@Component({
  selector: 'app-usuario-form-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule, MatSlideToggleModule],
  template: `
    <h2 mat-dialog-title>{{ editando ? 'Editar usuário' : 'Novo usuário' }}</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div mat-dialog-content class="grid">
        @if (erro()) { <div class="erro-box col2"><mat-icon>error</mat-icon> {{ erro() }}</div> }
        <mat-form-field appearance="outline" class="col2">
          <mat-label>Nome</mat-label>
          <input matInput formControlName="nome" maxlength="120" />
          @if (form.controls.nome.touched && form.controls.nome.invalid) { <mat-error>Informe o nome</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>E-mail</mat-label>
          <input matInput type="email" formControlName="email" maxlength="160" />
          @if (form.controls.email.touched && form.controls.email.invalid) { <mat-error>E-mail inválido</mat-error> }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Perfil</mat-label>
          <mat-select formControlName="perfil">
            @for (p of perfis; track p.valor) { <mat-option [value]="p.valor">{{ p.rotulo }}</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Telefone (opcional)</mat-label>
          <input matInput formControlName="telefone" maxlength="20" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>{{ editando ? 'Nova senha (opcional)' : 'Senha' }}</mat-label>
          <input matInput type="password" formControlName="senha" maxlength="72" autocomplete="new-password" />
          @if (form.controls.senha.touched && form.controls.senha.invalid) { <mat-error>Mínimo 6 caracteres</mat-error> }
          @if (editando) { <mat-hint>Em branco mantém a atual</mat-hint> }
        </mat-form-field>
        <mat-form-field appearance="outline" class="col2">
          <mat-label>Endereço (opcional)</mat-label>
          <input matInput formControlName="endereco" maxlength="300" />
        </mat-form-field>
        <mat-slide-toggle formControlName="ativo" color="primary" class="col2">Usuário ativo</mat-slide-toggle>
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
export class UsuarioFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminUsuarioService);
  protected readonly ref = inject(MatDialogRef<UsuarioFormDialog>);
  private readonly data = inject<{ usuario?: Usuario }>(MAT_DIALOG_DATA);

  protected readonly perfis = PERFIS;
  protected readonly editando = !!this.data?.usuario;
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nome: [this.data?.usuario?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
    email: [this.data?.usuario?.email ?? '', [Validators.required, Validators.email]],
    perfil: [this.data?.usuario?.perfil ?? ('COZINHEIRO' as Perfil), Validators.required],
    telefone: [this.data?.usuario?.telefone ?? ''],
    endereco: [this.data?.usuario?.endereco ?? ''],
    senha: ['', this.data?.usuario ? [Validators.minLength(6)] : [Validators.required, Validators.minLength(6)]],
    ativo: [this.data?.usuario ? this.data.usuario.status === 'ATIVO' : true],
  });

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      nome: v.nome.trim(),
      email: v.email.trim(),
      perfil: v.perfil,
      telefone: v.telefone?.trim() || null,
      endereco: v.endereco?.trim() || null,
      senha: v.senha?.trim() ? v.senha.trim() : null,
      status: v.ativo ? ('ATIVO' as const) : ('INATIVO' as const),
    };
    this.salvando.set(true);
    this.erro.set(null);
    const req$ = this.editando
      ? this.service.atualizar(this.data.usuario!.id, payload)
      : this.service.criar(payload);
    req$.subscribe({
      next: (u) => this.ref.close(u),
      error: (e) => { this.erro.set(mensagemDeErro(e)); this.salvando.set(false); },
    });
  }
}
