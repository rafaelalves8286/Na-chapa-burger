import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { CorFoodCost, Ingrediente, Prato, UnidadeMedida } from '../../../core/models';
import { AdminCardapioService } from '../../../core/services/admin-cardapio.service';
import { NotifyService } from '../../../core/services/notify.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

const UNIDADES: UnidadeMedida[] = ['G', 'ML', 'UN', 'KG', 'L'];
const ROTULO_COR: Record<CorFoodCost, string> = { VERDE: 'saudável', AMARELO: 'atenção', VERMELHO: 'acima do ideal' };

/**
 * Bloco 4 — Ficha técnica e custo (RF-011/012/013).
 * O custo é calculado no back (fonte da verdade); aqui mostramos uma prévia ao vivo com a mesma fórmula.
 * custo = Σ(quantidade × fator × custo_unitário) / rendimento · food cost % = custo / preço × 100.
 */
@Component({
  selector: 'app-ficha-dialog',
  imports: [ReactiveFormsModule, CurrencyPipe, DecimalPipe, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Ficha técnica — {{ prato.nome }}</h2>

    @if (carregando()) {
      <div mat-dialog-content><div class="centro"><mat-spinner diameter="36" /></div></div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="salvar()">
        <div mat-dialog-content class="corpo">
          @if (erro()) { <div class="erro-box"><mat-icon>error</mat-icon> {{ erro() }}</div> }

          <div class="topo">
            <mat-form-field appearance="outline" class="rend">
              <mat-label>Rendimento (porções)</mat-label>
              <input matInput type="number" min="1" formControlName="rendimento" />
              @if (form.controls.rendimento.invalid) { <mat-error>Mínimo 1</mat-error> }
            </mat-form-field>
            <div class="preco">Preço de venda <strong>{{ prato.precoVenda | currency: 'BRL' }}</strong></div>
          </div>

          <!-- ===== Ingredientes ===== -->
          <div class="secao-titulo">
            <span>Ingredientes</span>
            <button mat-stroked-button type="button" (click)="addItem()"><mat-icon>add</mat-icon> Adicionar</button>
          </div>

          @if (itens.length === 0) {
            <p class="vazio">Nenhum ingrediente. Adicione ao menos 1 para calcular o custo e poder ativar o prato.</p>
          } @else {
            <div class="itens" formArrayName="itens">
              <div class="cab">
                <span>Ingrediente</span><span class="dir">Qtd.</span><span>Un.</span>
                <span class="dir">Fator</span><span class="dir">Subtotal</span><span></span>
              </div>
              @for (linha of itens.controls; track $index; let i = $index) {
                <div class="linha" [formGroupName]="i">
                  <mat-form-field appearance="outline" class="sem-sub">
                    <mat-select formControlName="ingredienteId" placeholder="Escolha" (selectionChange)="aoTrocarIngrediente(i)">
                      @for (ing of ingredientes(); track ing.id) {
                        <mat-option [value]="ing.id">{{ ing.nome }} ({{ ing.custoUnitario | currency: 'BRL' }}/{{ ing.unidadePadrao }})</mat-option>
                      }
                    </mat-select>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="sem-sub num">
                    <input matInput type="number" min="0.001" step="0.001" formControlName="quantidade" />
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="sem-sub un">
                    <mat-select formControlName="unidade">
                      @for (u of unidades; track u) { <mat-option [value]="u">{{ u }}</mat-option> }
                    </mat-select>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="sem-sub num">
                    <input matInput type="number" min="1" step="0.01" formControlName="fatorCorrecao" />
                    @if (linha.get('fatorCorrecao')?.hasError('min')) { <mat-error>≥ 1,0</mat-error> }
                  </mat-form-field>
                  <span class="sub dir">{{ subtotal(i) | currency: 'BRL' }}</span>
                  <button mat-icon-button type="button" aria-label="Remover" (click)="removeItem(i)"><mat-icon>close</mat-icon></button>
                </div>
              }
            </div>
          }

          <mat-form-field appearance="outline" class="modo">
            <mat-label>Modo de preparo (opcional)</mat-label>
            <textarea matInput rows="3" formControlName="modoPreparo" maxlength="4000"></textarea>
          </mat-form-field>

          <!-- ===== Painel de custo (ao vivo) ===== -->
          <div class="painel" [class]="'cor-' + cor().toLowerCase()">
            <div class="bloco"><span class="rot">Custo</span><strong>{{ custo() | currency: 'BRL' }}</strong></div>
            <div class="bloco"><span class="rot">Food cost</span><strong>{{ foodCost() | number: '1.1-1' }}%</strong></div>
            <div class="bloco estado">
              <span class="pastilha"></span>
              <span>{{ rotuloCor() }}</span>
            </div>
          </div>
          @if (alerta()) {
            <div class="aviso"><mat-icon>warning</mat-icon> Food cost acima de 35% — reveja o preço ou a ficha (RN02).</div>
          }
        </div>

        <div mat-dialog-actions align="end">
          <button mat-button type="button" (click)="ref.close()">Cancelar</button>
          <button mat-flat-button class="btn-ember" type="submit" [disabled]="salvando()">
            @if (salvando()) { <mat-spinner diameter="22" /> } @else { Salvar ficha }
          </button>
        </div>
      </form>
    }
  `,
  styles: `
    :host { display: block; }
    .centro { display: grid; place-items: center; padding: 30px; }
    .corpo { display: flex; flex-direction: column; gap: 14px; padding-top: 6px; }
    .topo { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
    .rend { width: 200px; }
    .preco { color: var(--bb-muted); } .preco strong { color: var(--bb-fg); margin-left: 6px; }
    .secao-titulo { display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--bb-line); padding-top: 12px; font-weight: 700; }
    .vazio { color: var(--bb-muted); margin: 4px 0; }
    .itens { display: flex; flex-direction: column; gap: 4px; }
    .cab, .linha { display: grid; grid-template-columns: 2.2fr 1fr 0.9fr 1fr 1fr 44px; gap: 8px; align-items: center; }
    .cab { color: var(--bb-muted); font-size: .74rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 700; padding: 0 2px; }
    .dir { text-align: right; }
    .sub { font-weight: 700; }
    .sem-sub { width: 100%; }
    .sem-sub.num input, .sem-sub.un { text-align: right; }
    /* esconde o espaço do subscript dos campos dentro das linhas, p/ ficar compacto */
    .linha ::ng-deep .mat-mdc-form-field-subscript-wrapper { display: none; }
    .modo { width: 100%; }
    .painel { display: flex; gap: 26px; align-items: center; border: 1px solid var(--bb-line); border-radius: 12px; padding: 14px 18px; background: #0d0d0d; }
    .painel .bloco { display: flex; flex-direction: column; }
    .painel .rot { font-size: .74rem; color: var(--bb-muted); text-transform: uppercase; letter-spacing: .04em; }
    .painel strong { font-size: 1.35rem; }
    .estado { flex-direction: row !important; align-items: center; gap: 8px; margin-left: auto; }
    .pastilha { width: 12px; height: 12px; border-radius: 50%; background: var(--bb-muted); }
    .cor-verde .pastilha { background: #35d07f; } .cor-verde strong { color: #35d07f; }
    .cor-amarelo .pastilha { background: #f4c430; } .cor-amarelo strong { color: #f4c430; }
    .cor-vermelho .pastilha { background: #ff5a4d; } .cor-vermelho strong { color: #ff5a4d; }
    .aviso { display: flex; align-items: center; gap: 8px; color: #f4c430; font-size: .9rem; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
    @media (max-width: 620px) {
      .cab { display: none; }
      .linha { grid-template-columns: 1fr 1fr; grid-auto-rows: auto; }
      .linha .sem-sub:first-child { grid-column: 1 / -1; }
      .sub { grid-column: 1 / -1; text-align: left; }
    }
  `,
})
export class FichaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminCardapioService);
  private readonly notify = inject(NotifyService);
  protected readonly ref = inject(MatDialogRef<FichaDialog>);
  private readonly data = inject<{ prato: Prato }>(MAT_DIALOG_DATA);

  protected readonly prato = this.data.prato;
  protected readonly unidades = UNIDADES;
  protected readonly ingredientes = signal<Ingrediente[]>([]);
  protected readonly carregando = signal(true);
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    rendimento: [1, [Validators.required, Validators.min(1)]],
    modoPreparo: [''],
    itens: this.fb.array<ReturnType<FichaDialog['novaLinha']>>([]),
  });

  /** Espelha o formulário num signal para recalcular o custo ao vivo enquanto o usuário digita. */
  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly custo = computed(() => {
    void this.valores();
    const mapa = new Map(this.ingredientes().map((i) => [i.id, i.custoUnitario]));
    let soma = 0;
    for (const l of this.itens.controls) {
      const v = l.getRawValue();
      const custoUnit = mapa.get(Number(v.ingredienteId)) ?? 0;
      soma += (Number(v.quantidade) || 0) * (Number(v.fatorCorrecao) || 0) * custoUnit;
    }
    const rend = Number(this.form.controls.rendimento.value) || 1;
    return soma / (rend < 1 ? 1 : rend);
  });
  protected readonly foodCost = computed(() => {
    const p = this.prato.precoVenda;
    return p > 0 ? (this.custo() / p) * 100 : 0;
  });
  protected readonly cor = computed<CorFoodCost>(() => {
    const fc = this.foodCost();
    return fc <= 30 ? 'VERDE' : fc <= 35 ? 'AMARELO' : 'VERMELHO';
  });
  protected readonly alerta = computed(() => this.foodCost() > 35);
  protected readonly rotuloCor = computed(() => ROTULO_COR[this.cor()]);

  get itens(): FormArray {
    return this.form.controls.itens as FormArray;
  }

  constructor() {
    this.service.listarIngredientes().subscribe({
      next: (list) => { this.ingredientes.set(list); this.carregarFicha(); },
      error: (e) => { this.carregando.set(false); this.erro.set(mensagemDeErro(e)); },
    });
  }

  private carregarFicha(): void {
    this.service.buscarFicha(this.prato.id).subscribe({
      next: (f) => {
        this.form.controls.rendimento.setValue(f.rendimento ?? 1);
        this.form.controls.modoPreparo.setValue(f.modoPreparo ?? '');
        this.itens.clear();
        for (const it of f.itens) {
          this.itens.push(this.novaLinha(it.ingredienteId, it.quantidade, it.unidade, it.fatorCorrecao));
        }
        this.carregando.set(false);
      },
      error: (e) => { this.carregando.set(false); this.erro.set(mensagemDeErro(e)); },
    });
  }

  private novaLinha(ingredienteId = 0, quantidade = 1, unidade: UnidadeMedida = 'G', fatorCorrecao = 1) {
    return this.fb.nonNullable.group({
      ingredienteId: [ingredienteId, [Validators.required, Validators.min(1)]],
      quantidade: [quantidade, [Validators.required, Validators.min(0.001)]],
      unidade: [unidade, Validators.required],
      fatorCorrecao: [fatorCorrecao, [Validators.required, Validators.min(1)]],
    });
  }

  protected addItem(): void {
    this.itens.push(this.novaLinha());
  }
  protected removeItem(i: number): void {
    this.itens.removeAt(i);
  }

  /** Ao escolher o ingrediente, já sugere a unidade padrão dele. */
  protected aoTrocarIngrediente(i: number): void {
    const linha = this.itens.at(i);
    const ing = this.ingredientes().find((x) => x.id === Number(linha.get('ingredienteId')?.value));
    if (ing) linha.get('unidade')?.setValue(ing.unidadePadrao);
  }

  protected subtotal(i: number): number {
    const v = this.itens.at(i).getRawValue();
    const custoUnit = this.ingredientes().find((x) => x.id === Number(v.ingredienteId))?.custoUnitario ?? 0;
    return (Number(v.quantidade) || 0) * (Number(v.fatorCorrecao) || 0) * custoUnit;
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erro.set('Revise os campos destacados.');
      return;
    }
    if (this.itens.length === 0) {
      this.erro.set('Adicione ao menos 1 ingrediente.');
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      rendimento: Number(v.rendimento),
      modoPreparo: v.modoPreparo?.trim() || null,
      itens: this.itens.controls.map((l) => {
        const r = l.getRawValue();
        return {
          ingredienteId: Number(r.ingredienteId),
          quantidade: Number(r.quantidade),
          unidade: r.unidade as UnidadeMedida,
          fatorCorrecao: Number(r.fatorCorrecao),
        };
      }),
    };
    this.salvando.set(true);
    this.erro.set(null);
    this.service.salvarFicha(this.prato.id, payload).subscribe({
      next: (f) => {
        this.notify.sucesso(`Ficha salva — food cost ${f.foodCostPercent.toFixed(1)}%.`);
        this.ref.close(f);
      },
      error: (e) => { this.erro.set(mensagemDeErro(e)); this.salvando.set(false); },
    });
  }
}
