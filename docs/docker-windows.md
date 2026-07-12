Instalação com Docker no Windows (imagem única)

Resumo
- Este guia cria uma única imagem Docker que contém o backend Spring Boot e os arquivos estáticos do frontend Angular.
- Requisitos: Docker Desktop for Windows (WSL2 recommended) instalado e funcionando.

Passos

1) Abra um terminal (PowerShell/Windows Terminal) com Docker ativo.

2) Na raiz do repositório, construa a imagem:

```bash
docker build -t pigeon-app:latest .
```

3) Rode o container (mapeando porta 8080):

```bash
docker run -d --name pigeon -p 8080:8080 --restart unless-stopped pigeon-app:latest
```

4) Acesse o frontend via: http://localhost:8080
   - As chamadas para a API ficarão em `/` conforme configurado pelo backend (por exemplo, endpoints em `/fila` etc.).

Variáveis e ajustes
- Para passar variáveis Spring Boot (por exemplo `SPRING_PROFILES_ACTIVE`), use `-e`:

```bash
docker run -d -p 8080:8080 -e SPRING_PROFILES_ACTIVE=prod --name pigeon pigeon-app:latest
```

Notas e alternativas
- Este repo tem também um `printer-service` separado. A imagem única apresentada aqui une apenas o `pigeon-backend` e o `pigeon-frontend`.
- Separar em múltiplos contêineres (um para backend, outro para frontend) é mais alinhado com boas práticas; use `docker-compose` se quiser essa alternativa.
- Se preferir testar só o backend (sem empacotar o frontend), você pode construir apenas o módulo backend e rodar o jar:

```bash
# dentro de pigeon-backend
mvn -DskipTests package
java -jar target/pigeon-backend-1.0.0.jar
```

Problemas comuns no Windows
- Se o build do Node falhar, verifique se a rede do Docker tem acesso à internet para baixar dependências.
- No Windows, problemas de permissões com WSL2 podem ser resolvidos atualizando o Docker Desktop e ativando as integrações com a distribuição WSL usada.
