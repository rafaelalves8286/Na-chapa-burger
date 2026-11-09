import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

/** RF-005 / RF-038: login de todos os perfis. Volta para `returnUrl` (ex.: checkout) após entrar. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule],
  template: `
    <div class="container container-sm page">
      <div class="panel stack">
        <div>
          <h1 class="page-title">Entrar</h1>
          <p class="page-sub">Acesse sua conta para finalizar o pedido.</p>
        </div>

        @if (erro()) { <div class="erro-box" role="alert"><mat-icon>error</mat-icon> {{ erro() }}</div> }

        <form [formGroup]="form" (ngSubmit)="entrar()" class="stack" novalidate>
          <mat-form-field appearance="outline">
            <mat-label>E-mail</mat-label>
            <input matInput type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.touched && form.controls.email.invalid) { <mat-error>Informe um e-mail válido</mat-error> }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Senha</mat-label>
            <input matInput [type]="mostrar() ? 'text' : 'password'" formControlName="senha" autocomplete="current-password" />
            <button mat-icon-button matSuffix type="button" (click)="mostrar.set(!mostrar())" [attr.aria-label]="mostrar() ? 'Ocultar senha' : 'Mostrar senha'">
              <mat-icon>{{ mostrar() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>
            @if (form.controls.senha.touched && form.controls.senha.invalid) { <mat-error>Informe a senha</mat-error> }
          </mat-form-field>

          <button mat-flat-button class="btn-ember btn-lg" type="submit" [disabled]="enviando()">
            @if (enviando()) { <mat-spinner diameter="22" /> } @else { Entrar }
          </button>
        </form>

        <p class="muted centro">Ainda não tem conta? <a routerLink="/cadastro" [queryParams]="returnUrl() ? { returnUrl: returnUrl() } : null">Criar conta</a></p>

        @if (demo) {
          <div class="demo">
            <strong>Modo demonstração</strong> (dados falsos no navegador)<br />
            Admin: <code>admin&#64;email.com</code> · Gerente: <code>gerente&#64;email.com</code> · Cozinheiro: <code>cozinheiro&#64;email.com</code><br />
            Senha de todos: <code>senha123</code>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .centro { text-align: center; margin: 0; }
    .demo { background: #fff6e0; border: 1px dashed #e6b34a; border-radius: 12px; padding: 12px 14px; font-size: .85rem; line-height: 1.6; }
    code { background: rgb(0 0 0 / 6%); padding: 1px 5px; border-radius: 4px; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
  `,
})
export class Login {
  /** Query param `?returnUrl=` (withComponentInputBinding). */
  readonly returnUrl = input<string>();

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotifyService);

  protected readonly demo = environment.useMock;
  protected readonly mostrar = signal(false);
  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]],
  });

  protected entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.enviando.set(true);
    this.erro.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (r) => {
        this.notify.sucesso(`Bem-vindo, ${r.usuario.nome.split(' ')[0]}!`);
        const destino = this.returnUrl();
        // Cliente volta para onde estava; perfis internos vão para o painel.
        this.router.navigateByUrl(this.auth.isInterno() ? this.auth.rotaInicial() : destino || '/');
      },
      error: (e) => {
        this.erro.set(mensagemDeErro(e, 'Não foi possível entrar.'));
        this.enviando.set(false);
      },
    });
  }
}
