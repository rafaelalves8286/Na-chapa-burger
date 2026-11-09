/** Ícone e cor de fundo usados quando o prato não tem foto. Baseado no nome da categoria. */
export function visualDaCategoria(nome: string): { icone: string; classe: string } {
  const n = nome.toLowerCase();
  if (n.includes('bebida')) return { icone: 'local_drink', classe: 'cat-3' };
  if (n.includes('sobremesa') || n.includes('doce')) return { icone: 'icecream', classe: 'cat-4' };
  if (n.includes('acompanh') || n.includes('porç')) return { icone: 'tapas', classe: 'cat-2' };
  return { icone: 'lunch_dining', classe: 'cat-1' };
}
