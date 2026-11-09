import { CurrencyPipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { Router, RouterLink } from '@angular/router';
import { Prato } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { CardapioService } from '../../../core/services/cardapio.service';
import { CartService, QTD_MAXIMA } from '../../../core/services/cart.service';
import { NotifyService } from '../../../core/services/notify.service';
import { visualDaCategoria } from '../../../core/utils/visual-categoria';

/** RF-002: detalhe do prato + "Adicionar ao carrinho" (quantidade, sabor opcional e observações). */
@Component({
  selector: 'app-prato-detalhe',
  imports: [CurrencyPipe, FormsModule, RouterLink, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatProgressSpinnerModule, MatRadioModule],
  template: `
    <div class="container container-md page">
      <a routerLink="/" class="voltar"><mat-icon>arrow_back</mat-icon> Voltar ao cardápio</a>

      @if (carregando()) {
        <div class="centered"><mat-spinner diameter="40" /></div>
      } @else if (!prato()) {
        <div class="centered">
          <mat-icon>search_off</mat-icon>
          <h2>Prato não encontrado</h2>
          <a mat-flat-button routerLink="/" class="btn-ember">Ver cardápio</a>
        </div>
      } @else {
        @let p = prato()!;
        <div class="detalhe panel">
          <div class="prato-visual foto" [class]="'prato-visual foto ' + visual(p).classe">
            @if (p.fotoUrl) { <img [src]="p.fotoUrl" [alt]="p.nome" /> } @else { <mat-icon>{{ visual(p).icone }}</mat-icon> }
          </div>

          <div class="info stack">
            <div>
              <span class="chip">{{ p.categoriaNome }}</span>
              <h1>{{ p.nome }}</h1>
              <p class="desc">{{ p.descricao }}</p>
              <p class="muted tempo"><mat-icon inline>schedule</mat-icon> Preparo em cerca de {{ p.tempoPreparoMin }} minutos</p>
            </div>

            <div class="price grande">{{ p.precoVenda | currency: 'BRL' }}</div>

            @if (listaSabores().length) {
              <div class="sabores">
                <label class="sabores-label">Escolha o sabor <span class="obrig">*</span></label>
                <mat-radio-group [(ngModel)]="sabor" class="sabores-grupo" aria-label="Escolha o sabor">
                  @for (s of listaSabores(); track s) {
                    <mat-radio-button [value]="s" color="primary">{{ s }}</mat-radio-button>
                  }
                </mat-radio-group>
              </div>
            }

            <mat-form-field appearance="outline" class="full">
              <mat-label>Observações (ex.: sem cebola)</mat-label>
              <textarea matInput rows="2" maxlength="180" [(ngModel)]="observacoes"></textarea>
            </mat-form-field>

            <div class="row acao">
              <div class="qty" role="group" aria-label="Quantidade">
                <button type="button" (click)="quantidade.set(quantidade() - 1)" [disabled]="quantidade() <= 1" aria-label="Diminuir"><mat-icon>remove</mat-icon></button>
                <span aria-live="polite">{{ quantidade() }}</span>
                <button type="button" (click)="quantidade.set(quantidade() + 1)" [disabled]="quantidade() >= max" aria-label="Aumentar"><mat-icon>add</mat-icon></button>
              </div>
              <button mat-flat-button class="btn-ember btn-lg spacer" (click)="adicionar(p)">
                Adicionar · {{ p.precoVenda * quantidade() | currency: 'BRL' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .voltar { display: inline-flex; align-items: center; gap: 4px; margin-bottom: 16px; text-decoration: none; font-weight: 600; }
    .detalhe { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; padding: 20px; }
    .foto { min-height: 320px; border-radius: 12px; }
    .foto mat-icon { width: 96px; height: 96px; font-size: 96px; }
    h1 { font-size: 2rem; font-weight: 800; margin: 10px 0 8px; }
    .desc { line-height: 1.55; margin: 0 0 10px; }
    .tempo { display: flex; align-items: center; gap: 4px; margin: 0; }
    .tempo mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .grande { font-size: 1.9rem; }
    .sabores { display: flex; flex-direction: column; gap: 8px; }
    .sabores-label { font-weight: 600; }
    .sabores-label .obrig { color: var(--bb-lime); }
    .sabores-grupo { display: flex; flex-wrap: wrap; gap: 6px 18px; }
    .acao { align-items: stretch; }
    @media (max-width: 760px) { .detalhe { grid-template-columns: 1fr; } .foto { min-height: 220px; } }
  `,
})
export class PratoDetalhe {
  /** Vem da rota `/prato/:id` (withComponentInputBinding). */
  readonly id = input.required<string>();

  private readonly cardapio = inject(CardapioService);
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotifyService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly max = QTD_MAXIMA;
  protected readonly prato = signal<Prato | null>(null);
  protected readonly carregando = signal(true);
  protected readonly quantidade = signal(1);
  protected observacoes = '';
  protected sabor: string | null = null;

  constructor() {
    effect(() => {
      const id = Number(this.id());
      this.carregando.set(true);
      this.sabor = null;
      this.cardapio.buscar(id).subscribe({
        next: (p) => { this.prato.set(p); this.carregando.set(false); },
        error: () => { this.prato.set(null); this.carregando.set(false); },
      });
    });
  }

  /** Converte "Cola,Guaraná,Limão" em lista; vazio se o prato não tem sabores. */
  protected listaSabores(): string[] {
    return (this.prato()?.sabores ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  }

  protected adicionar(p: Prato): void {
    if (this.auth.isInterno()) {
      this.notify.erro('Contas internas não fazem pedidos. Entre com uma conta de cliente.');
      return;
    }
    if (this.listaSabores().length && !this.sabor) {
      this.notify.erro('Escolha o sabor antes de adicionar.');
      return;
    }
    // Sabor e observação viajam juntos no campo de observação do item (o cozinheiro vê tudo).
    const partes: string[] = [];
    if (this.sabor) partes.push(`Sabor: ${this.sabor}`);
    if (this.observacoes.trim()) partes.push(this.observacoes.trim());

    this.cart.adicionar(p, this.quantidade(), partes.join(' — '));
    this.notify.sucesso(`${this.quantidade()}× ${p.nome} no carrinho`);
    this.router.navigate(['/carrinho']);
  }

  protected visual(p: Prato) {
    return visualDaCategoria(p.categoriaNome);
  }
}
