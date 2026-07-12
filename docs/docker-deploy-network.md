Deploy da aplicação via Docker (macOS, Linux, Windows) — acessar pela rede interna

**Resumo**
- Guia passo‑a‑passo para construir a imagem `pigeon-app:latest`, rodar o container e expor a aplicação para outras máquinas da rede local. Inclui duas abordagens para IP fixo: 1) reservar IP no roteador (recomendado) e 2) usar `macvlan` (avançado).

**Requisitos**
- Docker instalado e funcionando (Docker Desktop no macOS/Windows; Docker Engine no Linux).

**1) Construir a imagem (na raiz do repositório)**
```bash
docker build -t pigeon-app:latest .
```

**2) Rodar com mapeamento de porta (forma simples e portátil)**
- Esta é a abordagem mais simples: o container atende na porta 8080 interna e mapeamos para a porta 8080 do host.
```bash
docker run -d --name pigeon -p 8080:8080 --restart unless-stopped \
  -e JAVA_TOOL_OPTIONS="-Dserver.address=0.0.0.0" \
  pigeon-app:latest
```
- Observações:
  - `-Dserver.address=0.0.0.0` garante que o Spring Boot aceite conexões externas.
  - Se a porta 8080 do host estiver ocupada, mude `-p 8081:8080` e acesse via `http://HOST_IP:8081`.

**3) Obter o IP da máquina host na rede local**
- macOS (Wi‑Fi):
```bash
ipconfig getifaddr en0
```
- Linux:
```bash
hostname -I | awk '{print $1}'
# ou use `ip addr show` e identifique a interface
```
- Windows (PowerShell):
```powershell
(Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi").IPAddress
```

Use esse IP (ex.: `192.168.1.42`) de outra máquina: `http://192.168.1.42:8080`.

**4) Tornar o IP fixo / previsível**
- Recomendado (simples e robusto): configure uma reserva de DHCP (DHCP reservation) no seu roteador para o MAC address da máquina host. Isso garante o mesmo IP sem alterar configurações do sistema host.

- Alternativa avançada (assignar IP direto ao container via `macvlan`):
  - Útil se quiser que o container tenha um IP no mesmo segmento da LAN. Requer privilégios e configuração cuidadosa.
  - Exemplo (substitua `br0`, subrede e gateway pelos valores da sua rede):
```bash
# criar rede macvlan (execute no host)
docker network create -d macvlan \
  --subnet=192.168.1.0/24 --gateway=192.168.1.1 \
  -o parent=eth0 macvlan_net

# rodar container com IP fixo 192.168.1.50
docker run -d --name pigeon-mv --network macvlan_net --ip 192.168.1.50 \
  -e JAVA_TOOL_OPTIONS="-Dserver.address=0.0.0.0" pigeon-app:latest
```
  - Limitações: dependendo do host/roteador, o host pode não conseguir alcançar diretamente o container pelo endereço macvlan (soluções existem — ver docs do Docker). Para uma IP fixa simples, prefira reserva DHCP no roteador.

**5) Abrir firewall (se aplicável)**
- macOS: permitir Docker / porta 8080 nas Preferências do Sistema → Rede/Firewall.
- Ubuntu com UFW:
```bash
sudo ufw allow 8080/tcp
sudo ufw reload
```
- Windows: abra o Firewall do Windows e permita a porta 8080 ou permita o app `Docker Desktop`.

**6) Testes**
- No host: `curl http://localhost:8080/`
- De outra máquina na mesma rede: `curl http://<HOST_IP>:8080/` ou abra no navegador `http://<HOST_IP>:8080`.

**7) docker-compose (exemplo simples)**
Crie `docker-compose.yml` na raiz com:
```yaml
version: '3.8'
services:
  pigeon:
    image: pigeon-app:latest
    container_name: pigeon
    ports:
      - "8080:8080"
    environment:
      - JAVA_TOOL_OPTIONS=-Dserver.address=0.0.0.0
    restart: unless-stopped

# Para rodar:
# docker-compose up -d --build
```

**Dicas finais / boas práticas**
- Para ambientes de produção, coloque um proxy reverso (nginx) e habilite TLS.
- Prefira reservar o IP no roteador em vez de usar macvlan, por simplicidade e compatibilidade.
- Documente o IP ou crie um registro DNS local/entrada no `/etc/hosts` das máquinas clientes para facilitar acesso.

—
Arquivo de referência: [docs/docker-windows.md](docs/docker-windows.md)
