import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { FilaService } from '../../services/fila.service';
import { TipoFila } from '../../models/fila.model';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-totem-tablet',
  standalone: true,
  imports: [CommonModule, ButtonModule, ToastModule, HttpClientModule],
  providers: [MessageService],
  templateUrl: './totem-tablet.component.html',
  styleUrls: ['./totem-tablet.component.scss']
})
export class TotemTabletComponent {
  processando = false;
  private printerServiceUrl = `http://${window.location.hostname}:4000`;

  constructor(
    private filaService: FilaService,
    private messageService: MessageService,
    private http: HttpClient
  ) {}

  gerarFicha(tipo: TipoFila): void {
    if (this.processando) return;

    this.processando = true;

    this.filaService.gerarFicha(tipo).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Ficha Gerada!',
          detail: `Sua senha é ${response.numero}. Por favor, aguarde ser chamado.`,
          life: 8000
        });
        
        this.imprimirFichaLocal(response);
        this.processando = false;
      },
      error: (error) => {
        console.error('Erro ao gerar ficha:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Não foi possível gerar sua ficha. Tente novamente.',
          life: 5000 
        });
        this.processando = false;
      }
    });
  }

  private imprimirFichaLocal(response: any): void {
    const html = `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            html, body { margin: 0; padding: 0; line-height: 1; }
            body { font-family: 'Courier New', Courier, monospace; width: 80mm; padding: 0 0 10mm 0; color: #000; }
            .center { text-align: center; margin: 0; padding: 0; line-height: 1; }
            .small { font-size: 3mm; margin: 0; padding: 0; line-height: 1; }
            .normal { font-size: 7mm; margin: 0; padding: 0; line-height: 1; }
            .numero { font-size: 17mm; font-weight: bold; margin: 0; padding: 0; line-height: 1; }
            .tipo { font-size: 9mm; margin: 0; padding: 0; line-height: 1; }
            .separator { border-top: 1px dashed #000000; margin: 1mm 0; padding: 0; line-height: 1; }
            .info { font-size: 4mm; color: #000000; margin: 1mm 0 0 0; padding: 0; line-height: 1; }
            .footer { font-size: 4mm; margin: 1mm 0 0 0; padding: 0; line-height: 1; }
          </style>
        </head> 
        <body>
          <div class="center normal">HUMANA</div>
          <div class="center normal">Medicina e Serviços</div>
          <div class="separator"></div>
          <div class="center numero">${response.numero}</div>
          <div class="center tipo">${this.getTipoDescricao(response.tipoDescricao || response.tipo)}</div>
          <div class="separator"></div>
          <div class="center info small">Emitido em: ${new Date(response.dataHoraGeracao || Date.now()).toLocaleString()}</div>
          <div class="center footer ">  <br></div>
          <div> <br> </div>
        </body>
      </html>
    `;

    const options = {
      pdf: {
        width: '80mm',
        height: '400mm',
        margin: { top: '0mm', bottom: '15mm', left: '2mm', right: '2mm' }
      },
      print: {
        // printer: 'NOME_DA_IMPRESSORA', // a gente tem que achar o nome da impressora pra por qunado instalar na maquina da clinica 
        copies: 1
      }
    };

    this.http.post(`${this.printerServiceUrl}/print`, { html, options }).subscribe({
      next: () => {
        // impressão feita silenciosamente, sem notificação
      },
      error: (err) => {
        console.error('Erro ao enviar para impressora local:', err);
        // falha de impressão não exibe toast ao usuário
      }
    });
  }

  private getTipoDescricao(tipo: string): string {
    const mapeamento: { [key: string]: string } = {
      'NORMAL': 'Comum',
      'Comum': 'Comum',
      'PREFERENCIAL': 'Preferencial',
      'Preferencial': 'Preferencial'
    };
    return mapeamento[tipo] || tipo;
  }

  gerarFichaNormal(): void {
    this.gerarFicha(TipoFila.NORMAL);
  }

  gerarFichaPreferencial(): void {
    this.gerarFicha(TipoFila.PREFERENCIAL);
  }
}
