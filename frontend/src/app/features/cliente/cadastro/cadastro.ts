import { Component, inject, input, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

function senhasIguais(g: AbstractControl): ValidationErrors | null {
  return g.get('senha')?.value === g.get('confirmar')?.value ? null : { senhasDiferentes: true };
}

/** RF-004: cadastro do cliente. O back valida e-mail único (409) e guarda a senha com BCrypt. */
@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule],
  template: `
    <div class="container container-sm page">
      <div class="panel stack">
        <div>
          <h1 class="page-title">Criar conta</h1>
          <p class="page-sub">Leva menos de um minuto.</p>
        </div>

        @if (erro()) { <div class="erro-box" role="alert"><mat-icon>error</mat-icon> {{ erro() }}</div> }

        <form [formGroup]="form" (ngSubmit)="cadastrar()" class="stack" novalidate>
          <mat-form-field appearance="outline">
            <mat-label>Nome completo</mat-label>
            <input matInput formControlName="nome" autocomplete="name" />
            @if (c.nome.touched && c.nome.invalid) { <mat-error>Informe seu nome (mín. 3 letras)</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>E-mail</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            @if (c.email.touched && c.email.invalid) { <mat-error>Informe um e-mail válido</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Telefone (com DDD)</mat-label>
            <input matInput type="tel" formControlName="telefone" autocomplete="tel" placeholder="11999998888" />
            @if (c.telefone.touched && c.telefone.invalid) { <mat-error>Use 10 ou 11 dígitos, só números</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Endereço de entrega</mat-label>
            <textarea matInput rows="2" formControlName="endereco" autocomplete="street-address"></textarea>
            <mat-hint>Rua, número, bairro e complemento</mat-hint>
            @if (c.endereco.touched && c.endereco.invalid) { <mat-error>Informe o endereço (mín. 10 caracteres)</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Senha</mat-label>
            <input matInput type="password" formControlName="senha" autocomplete="new-password" />
            @if (c.senha.touched && c.senha.invalid) { <mat-error>Mínimo de 6 caracteres</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Confirmar senha</mat-label>
            <input matInput type="password" formControlName="confirmar" autocomplete="new-password" />
            @if (c.confirmar.touched && form.hasError('senhasDiferentes')) { <mat-error>As senhas não conferem</mat-error> }
          </mat-form-field>

          <button mat-flat-button class="btn-ember btn-lg" type="submit" [disabled]="enviando()">
            @if (enviando()) { <mat-spinner diameter="22" /> } @else { Criar conta }
          </button>
        </form>

        <p class="muted centro">Já tem conta? <a routerLink="/login" [queryParams]="returnUrl() ? { returnUrl: returnUrl() } : null">Entrar</a></p>
      </div>
    </div>
  `,
  styles: `
    .centro { text-align: center; margin: 0; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
  `,
})
export class Cadastro {
  readonly returnUrl = input<string>();

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);

  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group(
    {
      nome: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      telefone: ['', [Validators.required, Validators.pattern(/^\d{10,11}$/)]],
      endereco: ['', [Validators.required, Validators.minLength(10)]],
      senha: ['', [Validators.required, Validators.minLength(6)]],
      confirmar: ['', [Validators.required]],
    },
    { validators: senhasIguais },
  );

  protected get c() {
    return this.form.controls;
  }

  protected cadastrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { confirmar: _confirmar, ...dados } = this.form.getRawValue();
    this.enviando.set(true);
    this.erro.set(null);
    // O cadastro já devolve o JWT: o cliente fica logado e segue direto (ex.: para o checkout).
    this.auth.register(dados).subscribe({
      next: () => {
        this.notify.sucesso('Conta criada! Bem-vindo à Na Chapa Burger.');
        this.router.navigateByUrl(this.returnUrl() || '/');
      },
      error: (e) => {
        this.erro.set(mensagemDeErro(e, 'Não foi possível criar a conta.'));
        this.enviando.set(false);
      },
    });
  }
}
