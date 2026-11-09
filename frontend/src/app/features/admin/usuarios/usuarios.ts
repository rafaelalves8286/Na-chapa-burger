import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Perfil, Usuario } from '../../../core/models';
import { AdminUsuarioService } from '../../../core/services/admin-usuario.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';
import { UsuarioFormDialog } from './usuario-form-dialog';

const ROTULO_PERFIL: Record<Perfil, string> = {
  ADMIN: 'Administrador', GERENTE: 'Gerente', COZINHEIRO: 'Cozinheiro', CLIENTE: 'Cliente',
};

/** Bloco admin — gestão de usuários/funcionários (RF-041). Exclusivo do ADMIN. */
@Component({
  selector: 'app-usuarios',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <div class="cabecalho">
      <div>
        <h1 class="page-title">Usuários</h1>
        <p class="page-sub">Cadastre e gerencie a equipe e os acessos ao sistema.</p>
      </div>
      <button mat-flat-button class="btn-ember" (click)="novo()"><mat-icon>person_add</mat-icon> Novo usuário</button>
    </div>

    @if (carregando()) {
      <div class="centered"><mat-spinner diameter="36" /></div>
    } @else {
      <div class="tabela">
        <div class="th linha">
          <span>Nome</span><span>E-mail</span><span class="cen">Perfil</span><span class="cen">Status</span><span class="cen">Ações</span>
        </div>
        @for (u of usuarios(); track u.id) {
          <div class="tr linha" [class.inativo]="u.status !== 'ATIVO'">
            <div><strong>{{ u.nome }}</strong>@if (ehVoce(u)) { <small class="voce">você</small> }</div>
            <span class="muted email">{{ u.email }}</span>
            <span class="cen"><span class="chip" [class]="'perfil-' + u.perfil.toLowerCase()">{{ rotulo(u.perfil) }}</span></span>
            <span class="cen"><span class="chip" [class.chip-ok]="u.status === 'ATIVO'" [class.chip-erro]="u.status !== 'ATIVO'">{{ u.status === 'ATIVO' ? 'Ativo' : 'Inativo' }}</span></span>
            <span class="cen acoes">
              <button mat-icon-button matTooltip="Editar" aria-label="Editar" (click)="editar(u)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button [matTooltip]="u.status === 'ATIVO' ? 'Inativar' : 'Ativar'" [attr.aria-label]="u.status === 'ATIVO' ? 'Inativar' : 'Ativar'" [disabled]="ehVoce(u)" (click)="toggle(u)">
                <mat-icon>{{ u.status === 'ATIVO' ? 'toggle_on' : 'toggle_off' }}</mat-icon>
              </button>
            </span>
          </div>
        } @empty {
          <p class="vazio">Nenhum usuário cadastrado.</p>
        }
      </div>
    }
  `,
  styles: `
    .cabecalho { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
    .tabela { border: 1px solid var(--bb-line); border-radius: 12px; overflow: hidden; }
    .th, .tr { display: grid; gap: 10px; align-items: center; padding: 12px 14px; }
    .linha { grid-template-columns: 1.6fr 2fr 1.1fr 0.9fr 1fr; }
    .th { background: #0c0c0c; color: var(--bb-muted); font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 700; }
    .tr { border-top: 1px solid var(--bb-line); }
    .tr:hover { background: rgb(255 255 255 / 3%); }
    .tr.inativo { opacity: .55; }
    .cen { text-align: center; }
    .email { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .voce { margin-left: 6px; font-size: .68rem; color: var(--bb-lime); border: 1px solid var(--bb-lime); border-radius: 6px; padding: 1px 6px; }
    .acoes { display: inline-flex; justify-content: center; }
    .acoes mat-icon { color: var(--bb-muted); }
    .acoes button:hover mat-icon { color: var(--bb-lime); }
    .chip { font-size: .74rem; padding: 3px 10px; border-radius: 999px; background: #161616; border: 1px solid var(--bb-line); }
    .perfil-admin { color: var(--bb-lime); border-color: rgb(200 255 0 / 40%); }
    .vazio { text-align: center; color: var(--bb-muted); padding: 28px 0; margin: 0; }
    .centered { display: grid; place-items: center; padding: 40px 0; }
    @media (max-width: 760px) {
      .linha { grid-template-columns: 1.4fr 1fr 1fr; }
      .linha span:nth-child(2), .tr.linha span:nth-child(2),
      .linha span:nth-child(4), .tr.linha span:nth-child(4) { display: none; }
    }
  `,
})
export class Usuarios implements OnInit {
  private readonly service = inject(AdminUsuarioService);
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotifyService);
  private readonly dialog = inject(MatDialog);

  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly carregando = signal(true);

  ngOnInit(): void {
    this.carregar();
  }

  protected rotulo(p: Perfil): string {
    return ROTULO_PERFIL[p];
  }

  protected ehVoce(u: Usuario): boolean {
    return this.auth.usuario()?.id === u.id;
  }

  protected novo(): void {
    this.abrir(undefined);
  }

  protected editar(u: Usuario): void {
    this.abrir(u);
  }

  private abrir(usuario?: Usuario): void {
    this.dialog
      .open(UsuarioFormDialog, { data: { usuario }, autoFocus: false, width: 'min(600px, 94vw)' })
      .afterClosed()
      .subscribe((salvo) => { if (salvo) { this.notify.sucesso('Usuário salvo.'); this.carregar(); } });
  }

  protected toggle(u: Usuario): void {
    const status = u.status === 'ATIVO' ? ('INATIVO' as const) : ('ATIVO' as const);
    this.service.mudarStatus(u.id, status).subscribe({
      next: () => { this.notify.sucesso(`"${u.nome}" agora está ${status === 'ATIVO' ? 'ativo' : 'inativo'}.`); this.carregar(); },
      error: (e) => this.notify.erro(mensagemDeErro(e)),
    });
  }

  private carregar(): void {
    this.carregando.set(true);
    this.service.listar().subscribe({
      next: (lista) => { this.usuarios.set(lista); this.carregando.set(false); },
      error: (e) => { this.carregando.set(false); this.notify.erro(mensagemDeErro(e)); },
    });
  }
}
