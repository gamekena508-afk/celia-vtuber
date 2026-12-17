# Modo Pet POV V02 — Captura GPU, Streaming Binário e OBS (17/12/2026)

Na referência privada, o Modo POV V02 simplifica a captura de janela no Pet nativo (Electron 45+ com `sharedTexture` e capturador WGC com ring buffer D3D11 de 4 slots): uma única captura por GPU atende dois destinos independentes — a prévia na aba `POV` via relay loopback autenticado (`/stream` binário de 24 bytes de cabeçalho + payload JPEG de até 256 KiB, além de `/live-state` e `/state?meta=1`) e o fundo do `Pet` principal — sem abrir um segundo Pet e sem depender de bots ou servidores externos para exibir vídeo.

Para eliminar o gargalo em que o avatar Live2D (~24 FPS em thread única) bloqueava os quadros do jogo, a mesma janela única `BaseWindow` empilha duas `WebContentsView` em processos renderer separados: atrás, uma superfície dedicada WebGL2 apenas para o vídeo POV; à frente, a camada transparente do avatar Live2D e legendas (mesmo HWND capturado pelo OBS).

```mermaid
flowchart TD
  A[Janela selecionada] --> B[Captura WGC GPU · ring de 4 slots]
  B --> C[povView · WebGL2 dedicada atrás]
  B --> D["Derivação JPEG limitada -> GET /stream"]
  C --> G[Janela única BaseWindow + live2dView transparente]
  D --> E[Prévia ao vivo na aba POV]
  E -->|Aplicar ao fundo| C
  E -->|Trocar janela| A
  E -->|Remover fundo| F[POST /remove-background]
```

## Referência técnica

Trecho sanitizado do relay loopback (`pov-tab-relay.js`), garantindo que cancelar uma prévia não derruba um fundo já aplicado:

```js
if (req.method === "POST" && req.url === "/remove-background") {
  const tok = req.headers["x-celia-pov-token"];
  const cur = tok ? lease.bearer(tok) : lease.active();
  if (!cur && !isApplied()) return send(409, { code: "not_ready" });
  trace("background_removed");
  removeBackground();
  return send(200, { phase: "removed", applied: false });
}
if (req.method === "POST" && req.url === "/cancel") {
  if (found.phase === "applied") return send(200, { phase: "applied" });
  trace("cancel_requested");
  lease.revoke("cancelled");
  return send(200, { phase: "cancelled" });
}
```

Trecho sanitizado do controlador Electron (`main.js`) no Windows para ocultar o Pet via `Ctrl + Shift + Espaço` sem torná-lo invisível no OBS (`window_capture`) e sem interromper a captura POV:

```js
if (petUserHidden) {
  if (typeof process !== "undefined" && process.platform === "win32") {
    petWindow.setAlwaysOnTop(false);
    if (typeof sendPetWindowToBottom === "function") sendPetWindowToBottom(); // HWND_BOTTOM
  } else {
    petWindow.hide();
  }
  publishPetWindow("user-hidden");
} else if (petSurfaceReady && !petRecoveryActive) {
  showHealthyPetSurface("user-restored");
}
```

## Regras anti-regressão medidas

- **Sincronia entre Pet e navegador:** ao alterar o protocolo do relay na referência privada, reiniciar o processo do Pet para carregar as novas rotas e atualizar o parâmetro `?v=` em `index.html` para evitar cache antigo no navegador.
- **Composição Windows/OBS:** usar `HWND_BOTTOM` no atalho `Ctrl + Shift + Espaço` e evitar minimizar de verdade a janela capturada ou o Pet (o DWM do Windows congela a composição de janelas minimizadas).
- **Avatar, tremor e HUD:** evitar `transform` CSS no contêiner raiz (`#root`) durante o fundo ativo, usar `backgroundColor` em vez do shorthand `background` no compositor (evita loop contínuo de `resize`) e manter a HUD vinculada apenas ao próprio interruptor.
- **Desempenho GPU e janela transparente:** usar `gl.texSubImage2D()` sem chamadas `gl.getError()` por frame e manter o fallback de exibição em `did-finish-load` na janela transparente no Electron 45+ no Windows.

## Validação

Na referência privada, passaram `19/19` testes Node POV (camada dedicada `BaseWindow`/`WebContentsView` em PIDs distintos no Electron 45.8.0, ring buffer de 4 slots GPU, seletor de janelas, fonte WGC, relay loopback e stream binário V02.1), o teste isolado do atalho de visibilidade do Pet, o smoke do relay e `48` testes Python focados do fluxo POV/Pet/HUD; o `git diff --check` e a varredura de segredos encerraram limpos. Em medição ao vivo após ativar o `BaseWindow` em 2 camadas com ring buffer GPU, `send_p95_ms` caiu de `41–43 ms` para `1,00–2,14 ms`, `ack_p95_ms` caiu de `116–166 ms` para `8,97–11,23 ms` e a transição `apply_requested` → `background_confirmed` ocorreu em `19 ms`. A homologação estendida de 5 minutos com o jogo fora do limite AFK de 10 FPS permanece pendente. O lançador Electron nativo, o binário WGC e a integração específica de jogo pertencem exclusivamente ao repositório privado e não integram o pacote público.

Projeto criado e mantido por Julian-shin (@gamekena508-afk), com base MIT Open-LLM-VTuber.
