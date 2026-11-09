import { Injectable, computed, signal } from '@angular/core';
import { ItemCarrinho, Prato } from '../models';

const CHAVE = 'bb_carrinho';
export const QTD_MAXIMA = 20;

/** Carrinho de compras (RF-003). Vive no navegador (localStorage) e sobrevive ao F5. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _itens = signal<ItemCarrinho[]>(this.carregar());

  readonly itens = this._itens.asReadonly();
  readonly quantidadeTotal = computed(() => this._itens().reduce((t, i) => t + i.quantidade, 0));
  readonly total = computed(() => this._itens().reduce((t, i) => t + i.precoUnitario * i.quantidade, 0));
  readonly vazio = computed(() => this._itens().length === 0);

  /** Mesmo prato + mesma observação = mesma linha (soma a quantidade). */
  adicionar(prato: Prato, quantidade = 1, observacoes = ''): void {
    const obs = observacoes.trim();
    this.atualizar((lista) => {
      const existente = lista.find((i) => i.pratoId === prato.id && i.observacoes === obs);
      if (existente) {
        return lista.map((i) =>
          i === existente ? { ...i, quantidade: Math.min(QTD_MAXIMA, i.quantidade + quantidade) } : i,
        );
      }
      return [
        ...lista,
        {
          pratoId: prato.id, nome: prato.nome, precoUnitario: prato.precoVenda,
          fotoUrl: prato.fotoUrl, categoriaNome: prato.categoriaNome,
          quantidade: Math.min(QTD_MAXIMA, quantidade), observacoes: obs,
        },
      ];
    });
  }

  alterarQuantidade(item: ItemCarrinho, quantidade: number): void {
    if (quantidade < 1) return this.remover(item);
    this.atualizar((lista) =>
      lista.map((i) => (i === item ? { ...i, quantidade: Math.min(QTD_MAXIMA, quantidade) } : i)),
    );
  }

  remover(item: ItemCarrinho): void {
    this.atualizar((lista) => lista.filter((i) => i !== item));
  }

  limpar(): void {
    this.atualizar(() => []);
  }

  private atualizar(fn: (lista: ItemCarrinho[]) => ItemCarrinho[]): void {
    this._itens.update(fn);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(this._itens()));
    } catch {
      /* sem localStorage: carrinho vale só nesta aba */
    }
  }

  private carregar(): ItemCarrinho[] {
    try {
      const bruto = localStorage.getItem(CHAVE);
      return bruto ? (JSON.parse(bruto) as ItemCarrinho[]) : [];
    } catch {
      return [];
    }
  }
}
