import { Component, OnInit, OnDestroy, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { BadgeModule } from 'primeng/badge';
import { FilaService } from '../../services/fila.service';
import { FichaResponse, FilaResponse, TipoFila } from '../../models/fila.model';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { ViewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-display-tv',
  standalone: true,
  imports: [CommonModule, CardModule, TableModule, BadgeModule],
  templateUrl: './display-tv.component.html',
  styleUrls: ['./display-tv.component.scss']
})
export class DisplayTvComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('announcementAudio') announcementAudio!: ElementRef<HTMLAudioElement>;
  fichaAtual: FichaResponse | null = null;
  historicoFichas: FichaResponse[] = [];
  historicoCompleto: FichaResponse[] = [];
  statusFilas: FilaResponse | null = null;
  
  dataHoraAtual: Date = new Date(); 
  
  fichaAtualKey: number = 0;
  TipoFila = TipoFila;

  // ── Áudio ────────────────────────────────────────────────────────────────
  // Ao carregar a página o browser já faz download e armazena o áudio
  // (preload="auto" no elemento HTML). Quando chega SSE, só tocamos.
  // O botão "Ativar Som" é necessário UMA vez para desbloquear a política
  // de autoplay do browser — depois disso todos os plays funcionam.
  audioEnabled = false;

  /** Botão "Ativar Som" — desbloqueia autoplay com um gesto do usuário. */
  enableSound(): void {
    const audioEl = this.announcementAudio.nativeElement;
    audioEl.play()
      .then(() => {
        audioEl.pause();
        audioEl.currentTime = 0;
        this.audioEnabled = true;
      })
      .catch(() => {
        // mesmo se falhar, marcar como ativo — o play do SSE vai tentar
        this.audioEnabled = true;
      });
  }

  /** Toca o áudio já armazenado pelo browser. */
  private tocarAudio(): void {
    if (!this.audioEnabled) return;
    const audioEl = this.announcementAudio.nativeElement;
    audioEl.currentTime = 0;
    audioEl.play().catch((err: any) => console.warn('Erro ao tocar áudio:', err));
  }

  ngAfterViewInit(): void {
    // Garantir que o browser começa o download imediatamente
    this.announcementAudio.nativeElement.load();
  }

  private listaChamadosLocal: FichaResponse[] = [];
  private primeiraCarga = true;

  private refreshSubscription?: Subscription;
  private clockSubscription?: Subscription;
  private sse?: EventSource;

  constructor(
    private filaService: FilaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.atualizarRelogio(); 
    this.carregarDados();
    
    this.refreshSubscription = interval(500)
      .pipe(switchMap(() => this.filaService.obterStatusFilas()))
      .subscribe({
        next: (response) => {
          this.processarResponse(response);
          this.cdr.detectChanges();
        },
        error: (error) => console.error('Erro ao carregar dados:', error)
      });

    this.clockSubscription = interval(1000).subscribe(() => {
      this.atualizarRelogio();
    });

    // Setup Server-Sent Events listener to receive immediate call notifications
    // Use the same backend host:port as fila.service.ts to work both locally and via Docker nginx proxy
    try {
      const backendBase = `http://${window.location.hostname}:8080`;
      this.sse = new EventSource(`${backendBase}/events`);
      this.sse.addEventListener('call', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data as string);
          const ficha: FichaResponse = {
            numero: data.numero,
            tipo: data.tipo,
            tipoDescricao: data.tipoDescricao || '',
            dataHoraGeracao: data.dataHoraGeracao,
            chamada: true,
            posicaoNaFila: 0
          };

          const exists = this.listaChamadosLocal.some(f => f.numero === ficha.numero);
          if (!exists) this.listaChamadosLocal.push(ficha);

          this.fichaAtual = ficha;
          this.fichaAtualKey++;
          this.tocarAudio();
          this.cdr.detectChanges();
        } catch (err) {
          console.error('Erro ao processar evento SSE:', err);
        }
      });
      this.sse.onerror = (err) => {
        console.warn('SSE connection error', err);
      };
    } catch (err) {
      console.warn('SSE not supported or failed to initialize', err);
    }
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
    this.clockSubscription?.unsubscribe();
    if (this.sse) {
      this.sse.close();
    }
  }

  private carregarDados(): void {
    this.filaService.obterStatusFilas().subscribe({
      next: (response) => {
        this.processarResponse(response);
      },
      error: (error) => console.error('Erro ao carregar dados iniciais:', error)
    });
  }

  private processarResponse(response: FilaResponse): void {
    this.statusFilas = response;

    const todasFichas = [...response.filaPreferencial, ...response.filaNormal];
    const chamadasNoBackend = todasFichas.filter(f => f.chamada);

    // Manter lista local para o histórico (ordenada por hora da chamada)
    if (this.primeiraCarga) {
      this.listaChamadosLocal = chamadasNoBackend.sort((a, b) =>
        new Date(a.dataHoraChamada ?? a.dataHoraGeracao).getTime() -
        new Date(b.dataHoraChamada ?? b.dataHoraGeracao).getTime()
      );
      this.primeiraCarga = false;
    } else {
      chamadasNoBackend.forEach(ficha => {
        const jaEstavaNaLista = this.listaChamadosLocal.some(local => local.numero === ficha.numero);
        if (!jaEstavaNaLista) this.listaChamadosLocal.push(ficha);
      });
      this.listaChamadosLocal = this.listaChamadosLocal.filter(local =>
        chamadasNoBackend.some(backend => backend.numero === local.numero)
      );
      this.listaChamadosLocal.sort((a, b) =>
        new Date(a.dataHoraChamada ?? a.dataHoraGeracao).getTime() -
        new Date(b.dataHoraChamada ?? b.dataHoraGeracao).getTime()
      );
    }

    // ── CORREÇÃO: usa o campo explícito do backend, nunca infere pela posição ──
    const ultimaDoBackend = response.ultimaFichaChamada;
    if (ultimaDoBackend && (!this.fichaAtual || this.fichaAtual.numero !== ultimaDoBackend.numero)) {
      this.fichaAtual = { ...ultimaDoBackend };
      this.fichaAtualKey++;
      this.tocarAudio();
    }

    // Atualiza histórico (todas chamadas menos a atual, últimas 5 invertidas)
    const semAtual = this.listaChamadosLocal.filter(f => f.numero !== this.fichaAtual?.numero);
    this.historicoFichas = semAtual.slice(-5).reverse();
    this.historicoCompleto = [...this.historicoFichas];
  }

  private atualizarRelogio(): void {
    this.dataHoraAtual = new Date();
  }

  getCorFundo(): string {
    if (!this.fichaAtual) return '#FD3235';
    return (this.fichaAtual.tipo === TipoFila.PREFERENCIAL || String(this.fichaAtual.tipo) === 'PREFERENCIAL')
      ? '#FD3235' 
      : '#00C851';
  }

  getTipoTexto(): string {
    if (!this.fichaAtual) return 'AGUARDANDO';
    return (this.fichaAtual.tipo === TipoFila.PREFERENCIAL || String(this.fichaAtual.tipo) === 'PREFERENCIAL')
      ? 'PREFERENCIAL' 
      : 'NORMAL';
  }

  formatarDataHora(dataHora: string): string {
    const data = new Date(dataHora);
    const horas = data.getHours().toString().padStart(2, '0');
    const minutos = data.getMinutes().toString().padStart(2, '0');
    return `${horas}:${minutos}`;
  }

  trackByNumero(index: number, ficha: FichaResponse): string {
    return ficha.numero;
  }
  getStatusTexto(ficha: FichaResponse): string { return ficha.chamada ? 'Atendido' : 'Aguardando'; }
  getSeverityStatus(ficha: FichaResponse): 'success' | 'warning' { return ficha.chamada ? 'success' : 'warning'; }


}