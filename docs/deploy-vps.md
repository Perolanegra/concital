# Deploy da API na VPS

A API e o banco rodam na mesma VPS do DepiRoll, em `https://concital.sacpp.site`. O app continua no GitHub Pages. A VPS
não compila nada: a CI publica a imagem no GHCR e avisa qual commit vai ao ar.

**O deploy nasce desligado.** Ele só age quando a variável `DEPLOY_ENABLED` do repositório vale `true`.

## O que é do Concital e o que é dividido

| | |
|---|---|
| Só do Concital | `/opt/concital` (compose, scripts, senhas), o usuário `concital`, os containers, o volume do banco, o site do Nginx e o backup |
| Dividido com o DepiRoll | a máquina (memória, disco, reinícios), o Nginx, o Docker e o firewall |

- **Memória:** o banco usa até 256 MB e a API até 128 MB. Somados aos 576 MB do DepiRoll, pedem a VPS de **2 GB**.
- **Porta:** a API atende em `127.0.0.1:3334`; a 3333 e a 8080 são do DepiRoll.
- **A chave de deploy só ativa uma versão:** ela roda `deploy-release <sha>` e mais nada. Não abre terminal nem dá acesso
  ao Docker, que equivaleria a root numa máquina com dados do DepiRoll.

## Ligar pela primeira vez

1. **Confirme os 2 GB** e que o DepiRoll está no ar: `free -h; df -h /; docker ps`.
2. **DNS:** crie o registro A de `concital.sacpp.site` para o IP da VPS.
3. **Chave de deploy,** na sua máquina, fora do repositório:

   ```bash
   ssh-keygen -t ed25519 -N "" -C concital-deploy -f ~/.ssh/concital-deploy
   ```

4. **Prepare a VPS.** Na raiz do repositório, copie a pasta `deploy/` e rode o script como root. Ele não mexe em firewall,
   SSH nem nos sites que existem, e pode rodar de novo:

   ```bash
   scp -r deploy root@IP_DA_VPS:/root/concital-deploy
   scp ~/.ssh/concital-deploy.pub root@IP_DA_VPS:/root/
   ssh root@IP_DA_VPS
   DOMAIN=concital.sacpp.site CERTBOT_EMAIL=SEU_EMAIL \
     DEPLOY_PUBLIC_KEY="$(< /root/concital-deploy.pub)" /root/concital-deploy/bootstrap-host
   ```

5. **Guarde uma cópia de `/opt/concital/secrets`** num cofre fora da VPS.
6. **GitHub,** em Settings:
   - Environments → `production`, limitado à branch `main`, com os secrets `VPS_HOST` (o IP), `VPS_SSH_PRIVATE_KEY` (o
     conteúdo de `~/.ssh/concital-deploy`) e `VPS_HOST_KEY` (a saída de
     `ssh-keyscan -t ed25519 IP_DA_VPS 2>/dev/null | cut -d' ' -f2-`, conferida com a da VPS);
   - Secrets and variables → Actions → Variables: `DEPLOY_ENABLED` = `true`.
7. **Primeiro deploy:** em Actions, rode de novo a última execução da `main`. Se ele falhar ao baixar a imagem, é porque
   ela nasceu privada no GHCR: em Packages → `concital-api` → Package settings, mude para **Public** (o
   código já é público e a imagem não leva senha) e rode de novo.

A partir daí, cada merge na `main` atualiza a API e depois o site, que passa a usá-la. As prévias de PR continuam na
semente, para um teste não publicar relato de verdade.

## O que cada deploy faz

Baixa a imagem, aplica as migrações, importa a semente (sem mexer no que a comunidade escreveu nem no que foi escondido),
troca a API e confere se ela responde. Se algo falhar, a versão anterior volta. As migrações não são desfeitas: cada uma
precisa funcionar também com a versão anterior da API.

A CI ensaia tudo isso em cada PR (`deploy/test.sh`). Mudou algo em `deploy/`? Copie a pasta e rode o `bootstrap-host` de
novo: os arquivos de `/opt/concital` só mudam pela mão do root.

## Dia a dia (na VPS, como root)

```bash
/opt/concital/bin/status                                          # versão, containers e memória
/opt/concital/bin/deploy-release "$(< /opt/concital/previous_sha)"  # voltar para a versão anterior
```

Para esconder um relato, um prato ou um lugar, o SQL está em `api/README.md`. Abra o banco com:

```bash
docker exec -it concital-postgres-1 psql -U postgres -d concital
```

## Backup

**Sem este passo, a única cópia dos relatos é a própria VPS.** Crie um bucket só do Concital (o Cloudflare R2 serve) e:

```bash
install -m 600 /root/concital-deploy/backup.env.example /opt/concital/secrets/backup.env
nano /opt/concital/secrets/backup.env
set -a; . /opt/concital/secrets/backup.env; set +a
restic init
/opt/concital/bin/backup
```

Guarde a `RESTIC_PASSWORD` no cofre: sem ela, o backup não abre. Depois disso, roda sozinho todo dia às 4h30 e guarda 7
diários, 4 semanais e 6 mensais. Para conferir: `journalctl -u concital-backup`.

Para restaurar (o banco de agora fica em `/opt/concital/before-restore.dump`):

```bash
CONFIRM=restaurar /opt/concital/bin/restore latest
```

## Mudar para uma VPS própria

Na nova, siga os passos acima, copiando antes o `/opt/concital/secrets` da antiga. Faça o deploy, rode o `restore latest`
e troque o DNS.
