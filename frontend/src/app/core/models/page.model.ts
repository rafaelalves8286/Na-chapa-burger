/** Espelha o `Page<T>` do Spring Data (RNF08: toda listagem é paginada). */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // página atual (começa em 0)
  size: number;
}

/** Formato padrão de erro devolvido pelo @ControllerAdvice (RNF06). */
export interface ApiError {
  status: number;
  message: string;
  timestamp?: string;
}
