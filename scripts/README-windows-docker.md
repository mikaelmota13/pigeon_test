**Docker Desktop — Instruções Rápidas para Windows**

Este guia assume que você já copiou os arquivos `pigeon-frontend.tar`, `pigeon-backend.tar` e `pigeon-printer.tar` para a máquina Windows.

Passos (PowerShell):

1) Carregar imagens:

```powershell
docker load -i pigeon-backend.tar
docker load -i pigeon-frontend.tar
docker load -i pigeon-printer.tar
```

2) Verificar imagens carregadas:

```powershell
docker images | findstr pigeon-
```

3) Subir com `docker compose` (arquivo incluso `docker-compose-windows.yml`):

```powershell
# no diretório onde colocou docker-compose-windows.yml
docker compose -f docker-compose-windows.yml up -d
```

4) Verificar containers e logs:

```powershell
docker ps
docker compose -f docker-compose-windows.yml logs -f pigeon-frontend
```

5) Acessar serviços do navegador (na mesma rede do host):

- Frontend: http://<HOST_IP>:8080/
- Backend:  http://<HOST_IP>:8081/
- Printer:  http://<HOST_IP>:4000/

Onde `<HOST_IP>` normalmente é o IP da máquina Windows na rede local (ex.: `192.168.1.10`). No Docker Desktop em Linux containers a porta host já estará exposta.

Dicas e resolução de problemas
- Usar `docker compose -f docker-compose-windows.yml down` para parar e remover containers.
- Se o frontend não comunicar com o backend verifique `docker compose logs pigeon-frontend` e se ambos estão na mesma rede `pigeon-net`.
- Impressão: containers não têm acesso automático a impressoras USB do host. Para impressão no `pigeon-printer` prefira impressora de rede ou um print-proxy. Se for necessário, indique o endereço do servidor CUPS/SMB na configuração.
- Para recarregar novas versões das imagens (se atualizar localmente): gere novos `.tar`, rode `docker load -i ...` e depois `docker compose -f docker-compose-windows.yml up -d --force-recreate --no-deps pigeon-backend pigeon-frontend pigeon-printer`.

Comandos úteis extras

```powershell
# criar rede (opcional, caso precise)
docker network create pigeon-net

# inspecionar portas vinculadas de um container
docker inspect -f "{{range $p,$conf := .NetworkSettings.Ports}}{{$p}} -> {{(index $conf 0).HostIp}}:{{(index $conf 0).HostPort}}{{"\n"}}{{end}}" pigeon-frontend
```

Se quiser, eu posso gerar um script PowerShell pronto (`scripts/windows-deploy.ps1`) que automatiza esses passos e valida serviços após subir. Deseja que eu gere? 
