import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FichaResponse, FilaResponse, GerarFichaRequest, TipoFila } from '../models/fila.model';

@Injectable({
  providedIn: 'root'
})
export class FilaService {
  private apiUrl = `http://${window.location.hostname}:8080/api/filas`;

  constructor(private http: HttpClient) { }

  /**
   * Gera uma nova ficha
   */
  gerarFicha(tipoFila: TipoFila): Observable<FichaResponse> {
    const request: GerarFichaRequest = { tipoFila };
    return this.http.post<FichaResponse>(`${this.apiUrl}/gerar`, request);
  }

  /**
   * Chama a próxima ficha da fila
   */
  chamarProximaFicha(tipoFila: TipoFila): Observable<FichaResponse> {
    const request: GerarFichaRequest = { tipoFila };
    return this.http.post<FichaResponse>(`${this.apiUrl}/chamar`, request);
  }

  /**
   * Obtém o status atual das filas
   */
  obterStatusFilas(): Observable<FilaResponse> {
    return this.http.get<FilaResponse>(`${this.apiUrl}/status`);
  }

  /**
   * Consulta uma ficha específica pelo número
   */
  consultarFicha(numero: string): Observable<FichaResponse> {
    return this.http.get<FichaResponse>(`${this.apiUrl}/ficha/${numero}`);
  }

  /**
   * Limpa todas as filas (para testes)
   */
  limparFilas(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/limpar`);
  }

  /**
   * Chama uma ficha específica pelo número
   */
  chamarFichaEspecifica(numero: string): Observable<FichaResponse> {
    return this.http.post<FichaResponse>(`${this.apiUrl}/chamar/${numero}`, {});
  }

  /**
   * Health check da API
   */
  healthCheck(): Observable<string> {
    return this.http.get(`${this.apiUrl}/health`, { responseType: 'text' });
  }
}

