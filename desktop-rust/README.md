# POLCORD Desktop Rust

Aplicativo nativo do POLCORD, escrito em Rust com `eframe/egui`. Não carrega o site, não usa Electron e não persiste mensagens.

## Rodar

```powershell
cargo run
```

## Estado da migração

Esta primeira etapa cria o shell nativo: janela, tema, navegação, canais, lista de membros e compositor local. O projeto web/Electron permanece intacto durante a migração para evitar perda de funcionalidades.

Próximas etapas: autenticação Rust, transporte E2EE, sincronização do relay, chamadas de voz e empacotamento Windows.
