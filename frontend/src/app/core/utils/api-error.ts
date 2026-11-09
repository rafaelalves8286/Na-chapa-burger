import { HttpErrorResponse } from '@angular/common/http';

/** Extrai a mensagem amigável de um erro do back (ou devolve um texto padrão). */
export function mensagemDeErro(err: unknown, padrao = 'Algo deu errado. Tente novamente.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Não foi possível falar com o servidor. Verifique sua conexão.';
    const msg = err.error?.message;
    if (typeof msg === 'string' && msg.trim()) return msg;
  }
  return padrao;
}
