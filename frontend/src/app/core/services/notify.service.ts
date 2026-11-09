import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Toasts de sucesso/erro (RNF10: feedback visual para o usuário). */
@Injectable({ providedIn: 'root' })
export class NotifyService {
  private readonly snack = inject(MatSnackBar);

  sucesso(mensagem: string): void {
    this.snack.open(mensagem, 'OK', { duration: 3000, panelClass: 'toast-sucesso', verticalPosition: 'bottom' });
  }

  erro(mensagem: string): void {
    this.snack.open(mensagem, 'Fechar', { duration: 5000, panelClass: 'toast-erro', verticalPosition: 'bottom' });
  }
}
