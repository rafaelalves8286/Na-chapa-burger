import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Categoria, Prato } from '../../../core/models';
import { AdminCardapioService } from '../../../core/services/admin-cardapio.service';
import { mensagemDeErro } from '../../../core/utils/api-error';

interface DadosPratoDialog {
  prato?: Prato;
  categorias: Categoria[];
}

/** Reduz a imagem no navegador (max 800px, JPEG) e devolve como data URL — assim a foto é leve e vai junto no banco. */
function comprimirImagem(file: File, max = 800, qualidade = 0.8): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('leitura'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('imagem'));
      img.onload = () => {
        const escala = Math.min(1, max / Math.max(img.width, img.height));
        const width = Math.round(img.width * escala);
        const height = Math.round(img.height * escala);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('canvas'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', qualidade));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Formulário de criar/editar prato (RF-010), com upload de imagem. O status é controlado na tabela. */
@Component({
  selector: 'app-prato-form-dialog',
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ editando ? 'Editar prato' : 'Novo prato' }}</h2>
    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div mat-dialog-content class="grid">
        @if (erro()) { <div class="erro-box col2"><mat-icon>error</mat-icon> {{ erro() }}</div> }

        <!-- Imagem -->
        <div class="col2 imagem">
          <label class="rotulo">Imagem do prato</label>
          <div class="img-area">
            @if (form.controls.fotoUrl.value) {
              <img [src]="form.controls.fotoUrl.value" alt="Pré-visualização" class="preview" />
            } @else {
              <div class="preview vazio"><mat-icon>image</mat-icon></div>
            }
            <div class="img-acoes">
              <input type="file" accept="image/*" hidden #fileInput (change)="onArquivo($event)" />
              <button mat-stroked-button type="button" (click)="fileInput.click()" [disabled]="processando()">
                <mat-icon>upload</mat-icon> Enviar arquivo
              </button>
              @if (form.controls.fotoUrl.value) {
                <button mat-button type="button" (click)="removerFoto()" [disabled]="processando()">Remover</button>
              }
              @if (processando()) { <mat-spinner diameter="20" /> }
            </div>
          </div>
        </div>

        <mat-form-field appearance="outline" class="col2">
          <mat-label>Nome</mat-label>
          <input matInput formControlName="nome" maxlength="120" />
          @if (form.controls.nome.touched && form.controls.nome.invalid) { <mat-error>Informe o nome</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Categoria</mat-label>
          <mat-select formControlName="categoriaId">
            @for (c of categorias; track c.id) { <mat-option [value]="c.id">{{ c.nome }}</mat-option> }
          </mat-select>
          @if (form.controls.categoriaId.touched && form.controls.categoriaId.invalid) { <mat-error>Escolha a categoria</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Preço de venda (R$)</mat-label>
          <input matInput type="number" step="0.01" formControlName="precoVenda" />
          @if (form.controls.precoVenda.touched && form.controls.precoVenda.invalid) { <mat-error>Informe um preço válido</mat-error> }
        </mat-form-field>

        <mat-form-field appearance="outline" class="col2">
          <mat-label>Descrição</mat-label>
          <textarea matInput rows="2" formControlName="descricao" maxlength="600"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Tempo de preparo (min)</mat-label>
          <input matInput type="number" formControlName="tempoPreparoMin" min="1" />
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Sabores (separados por vírgula)</mat-label>
          <input matInput formControlName="sabores" placeholder="Cola,Guaraná,Limão" />
          <mat-hint>Vazio = sem escolha de sabor</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" class="col2">
          <mat-label>Ou cole um link de imagem (opcional)</mat-label>
          <input matInput formControlName="fotoUrl" placeholder="https://..." />
          <mat-hint>Preenchido automaticamente ao enviar um arquivo</mat-hint>
        </mat-form-field>
      </div>
      <div mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Cancelar</button>
        <button mat-flat-button class="btn-ember" type="submit" [disabled]="salvando() || processando()">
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
    .rotulo { display: block; font-weight: 600; margin-bottom: 8px; font-size: .9rem; }
    .img-area { display: flex; align-items: center; gap: 16px; }
    .preview { width: 120px; height: 120px; object-fit: cover; border-radius: 12px; border: 1px solid var(--bb-line); background: #141414; }
    .preview.vazio { display: grid; place-items: center; color: var(--bb-muted); }
    .preview.vazio mat-icon { font-size: 40px; width: 40px; height: 40px; }
    .img-acoes { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
    button[type='submit'] { display: inline-flex; justify-content: center; align-items: center; }
    @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
  `,
})
export class PratoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AdminCardapioService);
  protected readonly ref = inject(MatDialogRef<PratoFormDialog>);
  private readonly data = inject<DadosPratoDialog>(MAT_DIALOG_DATA);

  protected readonly categorias = this.data.categorias;
  protected readonly editando = !!this.data?.prato;
  protected readonly salvando = signal(false);
  protected readonly processando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    nome: [this.data?.prato?.nome ?? '', [Validators.required, Validators.maxLength(120)]],
    categoriaId: [this.data?.prato?.categoriaId ?? (this.categorias[0]?.id ?? 0), [Validators.required, Validators.min(1)]],
    precoVenda: [this.data?.prato?.precoVenda ?? 0, [Validators.required, Validators.min(0.01)]],
    descricao: [this.data?.prato?.descricao ?? ''],
    tempoPreparoMin: [this.data?.prato?.tempoPreparoMin ?? 15, [Validators.required, Validators.min(1)]],
    sabores: [this.data?.prato?.sabores ?? ''],
    fotoUrl: [this.data?.prato?.fotoUrl ?? ''],
  });

  protected async onArquivo(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.erro.set('Selecione um arquivo de imagem.');
      return;
    }
    this.processando.set(true);
    this.erro.set(null);
    try {
      this.form.controls.fotoUrl.setValue(await comprimirImagem(file));
    } catch {
      this.erro.set('Não foi possível processar a imagem.');
    } finally {
      this.processando.set(false);
    }
  }

  protected removerFoto(): void {
    this.form.controls.fotoUrl.setValue('');
  }

  protected salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload = {
      categoriaId: Number(v.categoriaId),
      nome: v.nome,
      descricao: v.descricao?.trim() || null,
      fotoUrl: v.fotoUrl?.trim() || null,
      sabores: v.sabores?.trim() || null,
      precoVenda: Number(v.precoVenda),
      tempoPreparoMin: Number(v.tempoPreparoMin),
    };
    this.salvando.set(true);
    this.erro.set(null);
    const req$ = this.editando
      ? this.service.atualizarPrato(this.data.prato!.id, payload)
      : this.service.criarPrato(payload);
    req$.subscribe({
      next: (p) => this.ref.close(p),
      error: (e) => {
        this.erro.set(mensagemDeErro(e));
        this.salvando.set(false);
      },
    });
  }
}
