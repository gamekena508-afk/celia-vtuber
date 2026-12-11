# Inspector CLI V03.1 — 11/12/2026

Interface de diagnóstico da Célia: painel lateral direito independente, redimensionável e recolhível. Remove a barra de título simulada e os overlays Thinking/Processos do palco. A seção multimídia pode ser recolhida sem desmontar os painéis de captura. As preferências são persistidas localmente.

## Fluxo

```mermaid
flowchart LR
 A[Observabilidade local] --> B[Snapshot HTTP]
 A --> C[SSE trace]
 B --> D[Buffer de 3000 eventos]
 C --> D
 D --> E[Inspector CLI]
 E --> F[Detalhes e imagens disponíveis]
 E --> G[Busca, filtro, exportação]
```

O painel consome `/debug/observability/snapshot` e `/debug/observability/events`. Ocultar o painel não interrompe a coleta. O buffer é limitado; eventos mais antigos podem sair dele. Dados de credenciais são ocultados defensivamente.

## Expansão automática

Trecho real de `frontend/celia-inspector-cli.js`:

```js
const KEY="celia-inspector-v03", LIMIT=3000, AUTO_COUNT=6, AUTO_MS=15000;
function autoOpen(e,latest,now){return latest.includes(e._id)&&now-e._receivedAt<AUTO_MS}
```

Os seis eventos mais recentes abrem por até 15 segundos após a recepção. A escolha manual de abrir/fechar prevalece durante a sessão. A rolagem pausa ao inspecionar manualmente. A imagem fornecida pelo evento aparece antes do JSON, sem a base64 ocupar o painel de texto.

## Validação e limites

No desenvolvimento privado: 18 verificações isoladas em Chrome passaram, usando snapshot de 1.140 eventos reais e eventos/PNG de teste; 8 testes Python de regressão passaram. A imagem de teste não é uma captura de produção. A homologação visual completa da sessão permanece pendente.

O backend disponibiliza metadados permitidos. Frames efetivamente analisados, prompts integrais e stacks completos dependem de instrumentação adicional. Não há simulação de eventos em produção. Nenhuma alteração na captura de áudio ou no modelo.

Código público: `frontend/celia-inspector-cli.js`, `frontend/celia-inspector-cli.css`, `frontend/index.html` e bundle de interface. Base MIT Open-LLM-VTuber; projeto criado e mantido por Julian-shin (@gamekena508-afk).
