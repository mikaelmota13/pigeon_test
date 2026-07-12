/**
 * Tipos de fila disponíveis
 */
export enum TipoFila {
  NORMAL = 'NORMAL',
  PREFERENCIAL = 'PREFERENCIAL'
}

/**
 * Representa uma ficha gerada no sistema
 */
export interface FichaResponse {
  numero: string;
  tipo: TipoFila;
  tipoDescricao: string;
  dataHoraGeracao: string;
  dataHoraChamada?: string;
  chamada: boolean;
  posicaoNaFila: number;
}

/**
 * Request para gerar uma nova ficha
 */
export interface GerarFichaRequest {
  tipoFila: TipoFila;
}

/**
 * Response com informações sobre o estado das filas
 */
export interface FilaResponse {
  totalNormal: number;
  totalPreferencial: number;
  totalGeral: number;
  filaNormal: FichaResponse[];
  filaPreferencial: FichaResponse[];
  ultimaFichaChamada?: FichaResponse;
}

