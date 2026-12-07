# Atualizações automáticas do POLCORD

O POLCORD usa o GitHub Releases como hospedagem dos instaladores e do `latest.json`. Não é necessário criar um servidor próprio.

## Configuração única no GitHub

No repositório `kawan242freitas-gif/Vice`, abra `Settings > Secrets and variables > Actions` e crie:

- `TAURI_SIGNING_PRIVATE_KEY`: cole o conteúdo do arquivo `C:\Users\kawan\.tauri\polcord.key`.
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: deixe vazio ou não crie, pois a chave local foi gerada sem senha.

Nunca publique o arquivo `.key` no repositório. A chave pública já está embutida em `src-tauri/tauri.conf.json`.

## Publicar uma atualização

1. Atualize a versão em `package.json`, `src-tauri/Cargo.toml` e `src-tauri/tauri.conf.json`.
2. Use a mesma versão no tag, por exemplo `desktop-v0.2.1`.
3. Envie o tag para o GitHub:

```powershell
git push origin desktop-v0.2.1
```

O workflow compila o instalador assinado, cria o Release e anexa o `latest.json`. O app instalado consulta esse arquivo, baixa a atualização e reinicia para concluir a instalação.

O repositório precisa ser público para que o app instalado consiga acessar os assets do GitHub Releases sem autenticação.
