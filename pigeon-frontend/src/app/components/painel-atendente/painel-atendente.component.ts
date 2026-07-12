import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { BadgeModule } from 'primeng/badge';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';
import { FilaService } from '../../services/fila.service';
import { FichaResponse, FilaResponse, TipoFila } from '../../models/fila.model';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-painel-atendente',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    TableModule,
    BadgeModule,
    ToastModule,
    DialogModule
  ],
  providers: [MessageService],
  templateUrl: './painel-atendente.component.html',
  styleUrls: ['./painel-atendente.component.scss']
})
export class PainelAtendenteComponent implements OnInit, OnDestroy {

  public TipoFila = TipoFila;

  statusFilas: FilaResponse | null = null;
  ultimaFichaChamada: FichaResponse | null = null;
  historicoCompleto: FichaResponse[] = [];
  processando = false;
  attendedSet: Set<string> = new Set<string>();
  calledSet: Set<string> = new Set<string>();
  confirmacaoResetarVisivel = false;
  private refreshSubscription?: Subscription;

  constructor(
    private filaService: FilaService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.carregarDados();

    this.refreshSubscription = interval(5000)
      .pipe(switchMap(() => this.filaService.obterStatusFilas()))
      .subscribe({
        next: (response) => this.processarResponse(response),
        error: (error) => console.error('Erro ao carregar dados:', error)
      });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  abrirConfirmacaoReset(): void {
    this.confirmacaoResetarVisivel = true;
  }

  confirmarReset(): void {
    this.confirmacaoResetarVisivel = false;
    this.filaService.limparFilas().subscribe({
      next: () => {
        this.statusFilas = null;
        this.historicoCompleto = [];
        this.ultimaFichaChamada = null;
        this.attendedSet.clear();
        this.calledSet.clear();
        this.messageService.add({
          severity: 'success',
          summary: 'Senhas resetadas',
          detail: 'Todas as senhas foram removidas com sucesso.',
          life: 3000
        });
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível resetar as senhas.',
          life: 3000
        });
      }
    });
  }

  private carregarDados(): void {
    this.filaService.obterStatusFilas().subscribe({
      next: (response) => this.processarResponse(response),
      error: (error) => {
        console.error('Erro ao carregar dados iniciais:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível conectar ao servidor',
          life: 3000
        });
      }
    });
  }

  private processarResponse(response: FilaResponse): void {
    this.statusFilas = response;

    const todasFichas = [...response.filaPreferencial, ...response.filaNormal];
    this.historicoCompleto = todasFichas
      .sort((a, b) => new Date(b.dataHoraGeracao).getTime() - new Date(a.dataHoraGeracao).getTime())
      .slice(0, 10);

    // Usa o campo explícito do backend — nunca infere pela posição do array
    if (response.ultimaFichaChamada) {
      this.ultimaFichaChamada = response.ultimaFichaChamada;
    }
  }

  chamarProximaFichaNormal(): void {
    this.chamarProximaFicha(TipoFila.NORMAL);
  }

  chamarProximaFichaPreferencial(): void {
    this.chamarProximaFicha(TipoFila.PREFERENCIAL);
  }

  chamarFichaEspecifica(ficha: FichaResponse): void {
    if (this.processando) return;

    this.processando = true;

  this.filaService.chamarFichaEspecifica(ficha.numero).subscribe({
        next: (response) => {
          if (response) {
            this.ultimaFichaChamada = response;
            this.messageService.add({
              severity: 'success',
              summary: 'Ficha Chamada',
              detail: `Ficha ${response.numero} foi chamada`,
              life: 3000
            });
          }
          this.carregarDados();
          this.processando = false;
        },
        error: (error) => {
          console.error('Erro ao chamar ficha específica:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Não foi possível chamar a ficha selecionada',
            life: 3000
          });
          this.processando = false;
        }
      });
    } 

    onChamarClick(ficha: FichaResponse): void {
      // mark as called visually immediately
      if (!this.calledSet.has(ficha.numero)) {
        this.calledSet.add(ficha.numero);
      }
      this.chamarFichaEspecifica(ficha);
    }

  marcarAtendido(ficha: FichaResponse): void {
    if (this.processando) return;
    this.processando = true;

    // Reuse the same API to mark the ficha as called/attended on the backend
    this.filaService.chamarFichaEspecifica(ficha.numero).subscribe({
      next: (response) => {
        if (response) {
          this.messageService.add({
            severity: 'success',
            summary: 'Atendido',
            detail: `Ficha ${response.numero} marcada como atendida`,
            life: 3000
          });
          // mark locally as attended so 'Chamar' is disabled thereafter
          this.attendedSet.add(response.numero);
        }
        this.carregarDados();
        this.processando = false;
      },
      error: (error) => {
        console.error('Erro ao marcar atendido:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível marcar como atendido',
          life: 3000
        });
        this.processando = false;
      }
    });
  }
  private chamarProximaFicha(tipoFila: TipoFila): void {
    if (this.processando) return;

    this.processando = true;

    this.filaService.chamarProximaFicha(tipoFila).subscribe({
      next: (response) => {
        if (response) {
          this.ultimaFichaChamada = response;
          this.messageService.add({
            severity: 'success',
            summary: 'Ficha Chamada',
            detail: `Ficha ${response.numero} foi chamada`,
            life: 3000
          });
        } else {
          this.messageService.add({
            severity: 'info',
            summary: 'Fila Vazia',
            detail: 'Não há fichas aguardando',
            life: 3000
          });
        }
        this.carregarDados();
        this.processando = false;
      },
      error: (error) => {
        console.error('Erro ao chamar ficha:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível chamar a próxima ficha',
          life: 3000
        });
        this.processando = false;
      }
    });
  }

  getCorFundo(): string {
    if (!this.ultimaFichaChamada) return '#5B5B58';
    return this.ultimaFichaChamada.tipo === 'PREFERENCIAL' ? '#FD3235' : '#00C851';
  }

  formatarDataHora(dataHora: string): string {
    const data = new Date(dataHora);
    const horas = data.getHours().toString().padStart(2, '0');
    const minutos = data.getMinutes().toString().padStart(2, '0');
    return `${horas}:${minutos}`;
  }

  getStatusTexto(ficha: FichaResponse): string {
    return ficha.chamada ? 'Atendido' : 'Aguardando';
  }

  getSeverityStatus(ficha: FichaResponse): 'success' | 'info' | 'warning' | 'danger' {
    return ficha.chamada ? 'success' : 'warning';
  }
}
