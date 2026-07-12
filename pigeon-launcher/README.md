# Pigeon Launcher

Pequeno aplicativo desktop Java que abre a URL do sistema Pigeon.

Build e execução (requer JDK 17+ e Maven):

```bash
# compilar e empacotar jar 'fat' executável
mvn -f pigeon-launcher/pom.xml clean package

# o jar gerado ficará em:
ls pigeon-launcher/target/

# executar localmente
java -jar pigeon-launcher/target/pigeon-launcher-1.0.0.jar
```

Gerar instalador/executável Windows com `jpackage` (recomendo rodar no Windows):

```powershell
# no Windows, depois de gerar o jar, crie o instalador .exe
jpackage --input pigeon-launcher/target --name PigeonLauncher \
  --main-jar pigeon-launcher-1.0.0.jar \
  --main-class com.pigeon.launcher.PigeonLauncher \
  --type exe
```

Notas:
- `jpackage` faz parte do JDK (a partir de certos builds). Gerar instalador Windows costuma exigir executar o comando em máquina Windows.
- Se não quiser gerar .exe, basta distribuir o `jar` e instruir o usuário a executar `java -jar`.
- Para abrir uma URL diferente, altere a URI no `PigeonLauncher`.
