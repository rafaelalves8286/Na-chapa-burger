import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { Categoria, Prato } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { CardapioService } from '../../../core/services/cardapio.service';
import { CartService } from '../../../core/services/cart.service';
import { NotifyService } from '../../../core/services/notify.service';
import { visualDaCategoria } from '../../../core/utils/visual-categoria';

/** RF-001: cardápio público com filtro por categoria, hero da marca e seção "Sobre". */
@Component({
  selector: 'app-cardapio',
  imports: [CurrencyPipe, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <!-- ===================== HERO ===================== -->
    <section class="hero">
      <div class="hero-glow"></div>
      <div class="container hero-in">
        <img src="logo-nachapa.png" alt="Na Chapa Burger" class="hero-logo" />
        <h1 class="hero-titulo">Peça agora o seu</h1>
        <p class="hero-sub">Hambúrguer artesanal feito na chapa, na hora, e entregue quentinho na sua porta.</p>
        <div class="hero-cta">
          <button mat-flat-button class="btn-ember btn-lg" (click)="irParaCardapio()">
            <mat-icon>restaurant_menu</mat-icon> Ver cardápio
          </button>
          <a mat-stroked-button class="btn-lg btn-ghost" (click)="irParaSobre()">Conheça a gente</a>
        </div>
      </div>
    </section>

    <!-- ===================== SOBRE ===================== -->
    <section #sobre class="sobre">
      <div class="container">
        <p class="selo">Nossa história</p>
        <h2 class="sobre-titulo">Feito na chapa, <span class="hl">com amor</span>.</h2>
        <p class="sobre-texto">
          A Na Chapa Burger é uma cozinha dedicada só ao delivery. Cada hambúrguer é preparado na hora, na chapa
          bem quente, com ingredientes selecionados da <strong>mais alta qualidade</strong> — do pão ao blend.
          A gente faz com amor, porque acredita que servir bem é servir sempre o melhor.
        </p>

        <div class="valores">
          <article class="valor panel">
            <span class="valor-ic"><mat-icon>favorite</mat-icon></span>
            <h3>Feito com amor</h3>
            <p>Cada pedido é preparado com cuidado, como se fosse pra gente mesmo.</p>
          </article>
          <article class="valor panel">
            <span class="valor-ic"><mat-icon>verified</mat-icon></span>
            <h3>Alta qualidade</h3>
            <p>Ingredientes frescos e selecionados, escolhidos um a um todos os dias.</p>
          </article>
          <article class="valor panel">
            <span class="valor-ic"><mat-icon>room_service</mat-icon></span>
            <h3>Servir bem, sempre</h3>
            <p>Rápido, caprichado e exatamente do jeito que você pediu.</p>
          </article>
        </div>
      </div>
    </section>

    <!-- ===================== CARDÁPIO ===================== -->
    <div #cardapio class="container page cardapio">
      <h2 class="secao-titulo">Nosso cardápio</h2>
      <div class="filtros" role="tablist" aria-label="Filtrar por categoria">
        <button type="button" role="tab" [class.on]="categoriaAtiva() === null" [attr.aria-selected]="categoriaAtiva() === null" (click)="filtrar(null)">Todos</button>
        @for (c of categorias(); track c.id) {
          <button type="button" role="tab" [class.on]="categoriaAtiva() === c.id" [attr.aria-selected]="categoriaAtiva() === c.id" (click)="filtrar(c.id)">{{ c.nome }}</button>
        }
      </div>

      @if (carregando()) {
        <div class="centered"><mat-spinner diameter="40" /><span>Esquentando a chapa…</span></div>
      } @else if (erro()) {
        <div class="centered">
          <mat-icon>cloud_off</mat-icon>
          <h2>Não conseguimos carregar o cardápio</h2>
          <button mat-flat-button class="btn-ember" (click)="carregar()">Tentar de novo</button>
        </div>
      } @else if (pratos().length === 0) {
        <div class="centered"><mat-icon>no_meals</mat-icon><h2>Nenhum prato nesta categoria</h2></div>
      } @else {
        <div class="grade">
          @for (p of pratos(); track p.id) {
            <article class="card">
              <a [routerLink]="['/prato', p.id]" class="card-link" [attr.aria-label]="'Ver detalhes de ' + p.nome">
                <div class="prato-visual foto" [class]="'prato-visual foto ' + visual(p).classe">
                  @if (p.fotoUrl) { <img [src]="p.fotoUrl" [alt]="p.nome" loading="lazy" /> } @else { <mat-icon>{{ visual(p).icone }}</mat-icon> }
                </div>
                <div class="corpo">
                  <span class="cat">{{ p.categoriaNome }}</span>
                  <h3>{{ p.nome }}</h3>
                  <p class="desc">{{ p.descricao }}</p>
                </div>
              </a>
              <div class="rodape-card">
                <div>
                  <div class="price">{{ p.precoVenda | currency: 'BRL' }}</div>
                  <small class="muted"><mat-icon inline>schedule</mat-icon> {{ p.tempoPreparoMin }} min</small>
                </div>
                <button mat-flat-button class="btn-ember" (click)="adicionar(p)" [attr.aria-label]="(temSabores(p) ? 'Escolher sabor de ' : 'Adicionar ') + p.nome">
                  <mat-icon>{{ temSabores(p) ? 'tune' : 'add' }}</mat-icon> {{ temSabores(p) ? 'Escolher' : 'Adicionar' }}
                </button>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: `
    /* -------- HERO -------- */
    .hero { position: relative; overflow: hidden; background: radial-gradient(130% 90% at 50% -10%, #1c1c1c 0%, #101010 60%); padding: 36px 0 60px; }
    .hero-glow { position: absolute; left: 50%; top: -120px; width: 680px; height: 680px; transform: translateX(-50%); pointer-events: none;
      background: radial-gradient(circle, rgb(200 255 0 / 16%) 0%, transparent 60%); filter: blur(20px); }
    .hero-in { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; }
    .hero-logo { width: min(560px, 82vw); height: auto; }
    .hero-titulo { margin-top: 8px; font-size: clamp(1.4rem, 4.5vw, 2.6rem); font-weight: 800; line-height: 1.05; }
    .hero-sub { color: rgb(255 255 255 / 72%); font-size: clamp(1rem, 2.4vw, 1.2rem); max-width: 560px; margin: 16px 0 0; }
    .hero-cta { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 28px; }
    .btn-ghost.mat-mdc-outlined-button { color: #fff; border-color: rgb(255 255 255 / 30%); cursor: pointer; }
    .btn-ghost.mat-mdc-outlined-button:hover { border-color: var(--bb-lime); color: var(--bb-lime); }

    /* -------- SOBRE -------- */
    .sobre { padding: 64px 0; border-top: 1px solid var(--bb-line); background: linear-gradient(180deg, #101010, #141414); }
    .selo { display: inline-block; margin: 0 0 12px; padding: 4px 12px; border-radius: 999px; background: rgb(200 255 0 / 14%); color: var(--bb-lime); font-weight: 700; font-size: .78rem; letter-spacing: .08em; text-transform: uppercase; }
    .sobre-titulo { font-size: clamp(1.8rem, 4vw, 2.8rem); font-weight: 800; }
    .sobre-titulo .hl { color: var(--bb-lime); }
    .sobre-texto { max-width: 680px; color: rgb(255 255 255 / 78%); font-size: 1.08rem; line-height: 1.6; margin: 16px 0 0; }
    .valores { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 40px; }
    .valor { text-align: left; }
    .valor-ic { display: inline-grid; place-items: center; width: 52px; height: 52px; border-radius: 14px; background: rgb(200 255 0 / 14%); color: var(--bb-lime); margin-bottom: 14px; }
    .valor-ic mat-icon { font-size: 28px; width: 28px; height: 28px; }
    .valor h3 { font-size: 1.2rem; font-weight: 700; margin-bottom: 6px; }
    .valor p { margin: 0; color: var(--bb-muted); line-height: 1.5; }

    /* -------- CARDÁPIO -------- */
    .cardapio { scroll-margin-top: 80px; }
    .secao-titulo { font-size: clamp(1.6rem, 3vw, 2.1rem); font-weight: 800; margin-bottom: 18px; }
    .filtros { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; }
    .filtros button { border: 1px solid var(--bb-line); background: var(--bb-surface); color: #fff; padding: 9px 18px; border-radius: 999px; font: inherit; font-weight: 600; cursor: pointer; transition: border-color .15s ease, color .15s ease; }
    .filtros button:hover { border-color: var(--bb-lime); color: var(--bb-lime); }
    .filtros button.on { background: var(--bb-lime); border-color: var(--bb-lime); color: #101010; }
    .grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
    .card { display: flex; flex-direction: column; background: var(--bb-surface); border: 1px solid var(--bb-line); border-radius: var(--bb-radius); overflow: hidden; box-shadow: var(--bb-shadow); transition: transform .15s ease, border-color .15s ease; }
    .card:hover { transform: translateY(-3px); border-color: rgb(200 255 0 / 45%); }
    .card-link { color: inherit; text-decoration: none; flex: 1; display: block; }
    .foto { height: 170px; }
    .corpo { padding: 16px 18px 6px; }
    .cat { font-size: .75rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--bb-lime); }
    .corpo h3 { font-size: 1.25rem; font-weight: 700; margin: 4px 0 6px; }
    .desc { margin: 0; color: var(--bb-muted); font-size: .93rem; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .rodape-card { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 14px 18px 18px; }
    .price { font-size: 1.25rem; }
    small mat-icon { font-size: 14px; width: 14px; height: 14px; vertical-align: -2px; }

    @media (max-width: 760px) { .valores { grid-template-columns: 1fr; } }
  `,
})
export class Cardapio implements OnInit {
  private readonly cardapioService = inject(CardapioService);
  private readonly cart = inject(CartService);
  private readonly notify = inject(NotifyService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly pratos = signal<Prato[]>([]);
  protected readonly categoriaAtiva = signal<number | null>(null);
  protected readonly carregando = signal(true);
  protected readonly erro = signal(false);

  private readonly cardapioEl = viewChild<ElementRef<HTMLElement>>('cardapio');
  private readonly sobreEl = viewChild<ElementRef<HTMLElement>>('sobre');

  ngOnInit(): void {
    this.cardapioService.categorias().subscribe({ next: (c) => this.categorias.set(c), error: () => this.erro.set(true) });
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.erro.set(false);
    this.cardapioService.listar(this.categoriaAtiva()).subscribe({
      next: (pagina) => {
        this.pratos.set(pagina.content);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  protected filtrar(id: number | null): void {
    this.categoriaAtiva.set(id);
    this.carregar();
  }

  protected temSabores(p: Prato): boolean {
    return !!(p.sabores && p.sabores.trim());
  }

  protected adicionar(p: Prato): void {
    // Contas internas (admin/gerente/cozinha) não fazem pedidos (SRS: comprar é só do cliente).
    if (this.auth.isInterno()) {
      this.notify.erro('Contas internas não fazem pedidos. Entre com uma conta de cliente.');
      return;
    }
    // Prato com sabor não pode ser adicionado "no escuro": abre a tela do prato pra escolher.
    if (this.temSabores(p)) {
      this.router.navigate(['/prato', p.id]);
      return;
    }
    this.cart.adicionar(p, 1);
    this.notify.sucesso(`${p.nome} adicionado ao carrinho`);
  }

  protected visual(p: Prato) {
    return visualDaCategoria(p.categoriaNome);
  }

  protected irParaCardapio(): void {
    this.cardapioEl()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected irParaSobre(): void {
    this.sobreEl()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
