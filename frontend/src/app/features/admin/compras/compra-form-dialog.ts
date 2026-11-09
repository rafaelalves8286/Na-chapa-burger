import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Fornecedor, Ingrediente } from '../../../core/models';
import { AdminComprasService } from '../../../core/services/admin-compras.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

/** Registrar uma compra (RF-022): fornecedor + itens. Entra como rascunho; o estoque só sobe ao "receber". */
@Component({
  selector: 'app-compra-form-dialog',
  imports: [ReactiveFormsModule, CurrencyPipe, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>Nova compra</h2>
    @if (carregando()) {
      <div mat-dialog-content><div class="centro"><mat-spinner diameter="36" /></div></div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="salvar()">
        <div mat-dialog-content class="corpo">
          @if (erro()) { <div class="erro-box"><mat-icon>error</mat-icon> {{ erro() }}</div> }

          <mat-form-field appearance="outline">
            <mat-label>Fornecedor</mat-label>
            <mat-select formControlName="fornecedorId">
              @for (f of fornecedores; track f.id) { <mat-option [value]="f.id">{{ f.razaoSocial }}</mat-option> }
            </mat-select>
            @if (form.controls.fornecedorId.touched && form.controls.fornecedorId.invalid) { <mat-error>Escolha o fornecedor</mat-error> }
          </mat-form-field>

          <div class="secao-titulo">
            <span>Itens</span>
            <button mat-stroked-button type="button" (click)="addItem()"><mat-icon>add</mat-icon> Adicionar</button>
          </div>

          @if (itens.length === 0) {
            <p class="vazio">Adicione ao menos 1 item.</p>
          } @else {
            <div class="itens" formArrayName="itens">
              <div class="cab"><span>Ingrediente</span><span class="dir">Qtd.</span><span class="dir">Preço un.</span><span class="dir">Subtotal</span><span></span></div>
              @for (linha of itens.controls; track $index; let i = $index) {
                <div class="linha" [formGroupName]="i">
                  <mat-form-field appearance="outline" class="sem-sub">
                    <mat-select formControlName="ingredienteId" placeholder="Escolha">
                      @for (ing of ingredientes(); track ing.id) { <mat-option [value]="ing.id">{{ ing.nome }} ({{ ing.unidadePadrao }})</mat-option> }
                    </mat-select>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="sem-sub num">
                    <input matInput type="number" min="0.001" step="0.001" formControlName="quantidade" />
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="sem-sub num">
                    <input matInput type="number" min="0" step="0.0001" formControlName="precoUnitario" />
                  </mat-form-field>
                  <span class="sub dir">{{ subtotal(i) | currency: 'BRL' }}</span>
                  <button mat-icon-button type="button" aria-label="Remover" (click)="removeItem(i)"><mat-icon>close</mat-icon></button>
                </div>
              }
            </div>
          }

          <div class="total">Total da compra <strong>{{ total() | currency: 'BRL' }}</strong></div>
        </div>
        <div mat-dialog-actions align="end">
          <button mat-button type="button" (click)="ref.close()">Cancelar</button>
          <button mat-flat-button class="btn-ember" type="submit" [disabled]="salvando()">
            @if (salvando()) { <mat-spinner diameter="22" /> } @else { Registrar compra }
          </button>
        </div>
      </form>
    }
  `,
  styles: `
    :host { display: block; }
    .centro { display: grid; place-items: center; padding: 30px; }
    .corpo { display: flex; flex-direction: column; gap: 12px; padding-top: 6px; min-width: 520px; }
    .corpo > mat-form-field { width: 100%; }
    .secao-titulo { display: flex; align-items: center; justify-content: space-between; font-weight: 700; border-top: 1px solid var(--bb-line); padding-top: 10px; }
    .vazio { color: var(--bb-muted); margin: 2px 0; }
    .itens { display: flex; flex-direction: column; gap: 2px; }
    .cab, .linha { display: grid; grid-template-columns: 2.2fr 1fr 1.1fr 1fr 40px; gap: 8px; align-items: center; }
    .cab { color: var(--bb-muted); font-size: .72rem; text-transform: uppercase; letter-spacing: .04em; font-weight: 700; }
    .dir { text-align: right; }
    .sub { font-weight: 700; }
    .sem-sub { width: 100%; }
    .num input { text-align: right; }
    .linha ::ng-deep .mat-mdc-form-field-subscript-wrapper { display: none; }
    .total { display: flex; justify-content: flex-end; gap: 10px; align-items: baseline; border-top: 1px solid var(--bb-line); padding-top: 10px; }
    .total strong { font-size: 1.3rem; color: var(--bb-lime); }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
    @media (max-width: 600px) { .corpo { min-width: 0; } .cab { display: none; } .linha { grid-template-columns: 1fr 1fr; } .linha .sem-sub:first-child { grid-column: 1 / -1; } .sub { grid-column: 1 / -1; text-align: left; } }
  `,
})
export class CompraFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminComprasService);
  protected readonly ref = inject(MatDialogRef<CompraFormDialog>);

  protected fornecedores: Fornecedor[] = [];
  protected readonly ingredientes = signal<Ingrediente[]>([]);
  protected readonly carregando = signal(true);
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    fornecedorId: [0, [Validators.required, Validators.min(1)]],
    itens: this.fb.array<ReturnType<CompraFormDialog['novaLinha']>>([]),
  });

  private readonly valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly total = computed(() => {
    void this.valores();
    return this.itens.controls.reduce((acc, l) => {
      const v = l.getRawValue();
      return acc + (Number(v.quantidade) || 0) * (Number(v.precoUnitario) || 0);
    }, 0);
  });

  get itens(): FormArray {
    return this.form.controls.itens as FormArray;
  }

  constructor() {
    this.service.listarFornecedores().subscribe({
      next: (fs) => {
        this.fornecedores = fs.filter((f) => f.status === 'ATIVO');
        this.service.listarIngredientes().subscribe({
          next: (ings) => { this.ingredientes.set(ings); this.addItem(); this.carregando.set(false); },
          error: (e) => { this.carregando.set(false); this.erro.set(mensagemDeErro(e)); },
        });
      },
      error: (e) => { this.carregando.set(false); this.erro.set(mensagemDeErro(e)); },
    });
  }

  private novaLinha() {
    return this.fb.nonNullable.group({
      ingredienteId: [0, [Validators.required, Validators.min(1)]],
      quantidade: [1, [Validators.required, Validators.min(0.001)]],
      precoUnitario: [0, [Validators.required, Validators.min(0)]],
    });
  }

  protected addItem(): void {
    this.itens.push(this.novaLinha());
  }
  protected removeItem(i: number): void {
    this.itens.removeAt(i);
  }

  protected subtotal(i: number): number {
    const v = this.itens.at(i).getRawValue();
    return (Number(v.quantidade) || 0) * (Number(v.precoUnitario) || 0);
  }

  protected salvar(): void {
    if (this.form.invalid || this.itens.length === 0) {
      this.form.markAllAsTouched();
      this.erro.set('Escolha o fornecedor e adicione ao menos 1 item.');
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      fornecedorId: Number(v.fornecedorId),
      itens: this.itens.controls.map((l) => {
        const r = l.getRawValue();
        return { ingredienteId: Number(r.ingredienteId), quantidade: Number(r.quantidade), precoUnitario: Number(r.precoUnitario) };
      }),
    };
    this.salvando.set(true);
    this.erro.set(null);
    this.service.criarCompra(payload).subscribe({
      next: (c) => this.ref.close(c),
      error: (e) => { this.erro.set(mensagemDeErro(e)); this.salvando.set(false); },
    });
  }
}
