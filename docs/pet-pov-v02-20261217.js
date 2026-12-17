(function(){
const copy={
  "pt-BR":[
    "Modo Pet POV V02 — Captura GPU, 2 camadas e OBS (17/12/2026)",
    "Na referência privada, uma única captura GPU com ring buffer D3D11 de 4 slots (WGC + Electron 45+ sharedTexture) alimenta simultaneamente a prévia na aba POV e uma camada dedicada no fundo da mesma BaseWindow do Pet, desacoplada da thread do Live2D.",
    "Fluxo contínuo binário /stream (cabeçalho de 24 bytes + JPEG de até 256 KiB) e /live-state no relay loopback autenticado; POST /cancel preserva o fundo já aplicado, que só é limpo via POST /remove-background.",
    "No Windows, Ctrl + Shift + Espaço envia o Pet para trás (HWND_BOTTOM) em vez de petWindow.hide(), preservando a captura no OBS e evitando congelamento de DWM ou queda do POV.",
    "Medição ao vivo com 2 camadas WebContentsView + ring buffer GPU: send_p95_ms caiu de 41–43 ms para 1,00–2,14 ms e ack_p95_ms caiu de 116–166 ms para 8,97–11,23 ms (transição para fundo em 19 ms), mantendo #root sem transform e compositor em backgroundColor.",
    "Validação privada: 19/19 testes Node POV, teste do atalho de visibilidade, smoke do relay e 48 testes Python focados aprovados; homologação estendida de 5 minutos fora do limite AFK pendente. Lançador nativo, binário WGC e integração de jogo ficam apenas no repositório privado."
  ],
  "en":[
    "Pet POV Mode V02 — GPU Ring Buffer, 2-Layer BaseWindow & OBS (Dec 17, 2026)",
    "In the private reference, a single 4-slot D3D11 ring-buffer GPU capture (WGC + Electron 45+ sharedTexture) feeds both the POV tab preview and a dedicated background WebContentsView inside the same Pet BaseWindow, decoupled from the Live2D thread.",
    "Authenticated loopback relay serves binary /stream frames (24-byte header + JPEG up to 256 KiB) and /live-state; POST /cancel keeps an already applied background intact until explicit POST /remove-background.",
    "On Windows, Ctrl + Shift + Space sends the Pet behind other windows (HWND_BOTTOM) instead of calling petWindow.hide(), keeping OBS window capture alive and avoiding DWM freeze.",
    "Live measurement with 2-layer WebContentsView + GPU ring buffer: send_p95_ms dropped from 41–43 ms to 1.00–2.14 ms and ack_p95_ms dropped from 116–166 ms to 8.97–11.23 ms (19 ms apply transition), alongside no root CSS transform and backgroundColor compositor fixes.",
    "Private validation: 19/19 Node POV tests, visibility shortcut test, relay smoke check, and 48 focused Python tests passed; extended 5-minute live verification outside AFK cap remains pending. Native launcher, WGC binary, and game bridge remain private-only."
  ],
  "es":[
    "Modo Pet POV V02 — Captura GPU, 2 capas y OBS (17/12/2026)",
    "En la referencia privada, una única captura GPU con ring buffer D3D11 de 4 ranuras (WGC + Electron 45+ sharedTexture) alimenta la vista previa en la pestaña POV y una capa dedicada en el fondo de la misma BaseWindow del Pet, desacoplada del hilo Live2D.",
    "El relay loopback autenticado entrega tramas binarias /stream (cabecera de 24 bytes + JPEG de hasta 256 KiB) y /live-state; POST /cancel conserva el fondo ya aplicado hasta una llamada explícita a POST /remove-background.",
    "En Windows, Ctrl + Shift + Espacio envía el Pet al fondo (HWND_BOTTOM) en lugar de usar petWindow.hide(), manteniendo viva la captura en OBS y evitando congelamientos DWM.",
    "Medición en vivo con 2 capas WebContentsView + ring buffer GPU: send_p95_ms bajó de 41–43 ms a 1,00–2,14 ms y ack_p95_ms bajó de 116–166 ms a 8,97–11,23 ms (transición en 19 ms), manteniendo #root sin transform y backgroundColor en el compositor.",
    "Validación privada: 19/19 pruebas Node POV, prueba del atajo de visibilidad, smoke del relay y 48 pruebas Python enfocadas aprobadas; validación extendida de 5 minutos fuera del límite AFK pendiente. El lanzador nativo, el binario WGC y la integración de juego permanecen solo en el repositorio privado."
  ],
  "ja":[
    "Pet POV モード V02 — GPU リングバッファ・2層 BaseWindow・OBS 連携（2026年12月17日）",
    "非公開リファレンスでは、4スロット D3D11 リングバッファを用いた単一の GPU キャプチャ（WGC + Electron 45+ sharedTexture）が POV タブのプレビューと同一 BaseWindow 内の専用背景 WebContentsView を同時に駆動し、Live2D スレッドから分離しています。",
    "認証済みループバックリレーがバイナリ /stream（24バイトヘッダ + 最大 256 KiB JPEG）と /live-state を配信し、POST /cancel は適用済み背景を解除せず POST /remove-background のみで削除します。",
    "Windows では Ctrl + Shift + Space で petWindow.hide() の代わりに HWND_BOTTOM へ背面配置し、OBS のウィンドウキャプチャ維持と DWM 停止防止を両立しています。",
    "2層 WebContentsView + GPU リングバッファでの実測値：send_p95_ms が 41–43 ms から 1.00–2.14 ms へ、ack_p95_ms が 116–166 ms から 8.97–11.23 ms へ改善（背景適用 19 ms）、#root の transform 削除と backgroundColor 修正も維持。",
    "非公開検証：Node POV テスト 19/19、可視性ショートカット検証、リレースモーク、Python テスト 48件に合格。AFK 上限外での5分間連続検証は保留中。ネイティブランチャー、WGC バイナリ、ゲーム連携は公開パッケージに含まれません。"
  ],
  "zh-CN":[
    "Pet POV 模式 V02 — GPU 环形缓冲、双层 BaseWindow 与 OBS 兼容（2026年12月17日）",
    "在私有参考实现中，带有 4 槽 D3D11 环形缓冲的单路 GPU 捕获（WGC + Electron 45+ sharedTexture）同时驱动 POV 标签页预览和同一 BaseWindow 内的专用背景 WebContentsView，并与 Live2D 线程解耦。",
    "受鉴权的回环中继提供二进制 /stream（24 字节头 + 最大 256 KiB JPEG）与 /live-state；POST /cancel 不会撤销已应用的背景，仅通过 POST /remove-background 显式移除。",
    "在 Windows 上，Ctrl + Shift + Space 将 Pet 窗口置于底层（HWND_BOTTOM）而非调用 petWindow.hide()，从而保持 OBS 窗口捕获活跃并避免 DWM 冻结。",
    "双层 WebContentsView + GPU 环形缓冲实测：send_p95_ms 从 41–43 ms 降至 1.00–2.14 ms，ack_p95_ms 从 116–166 ms 降至 8.97–11.23 ms（应用切换 19 ms），并保持移除 #root transform 与 backgroundColor 修复。",
    "私有验证：19/19 项 Node POV 测试、可见性快捷键测试、中继冒烟测试与 48 项 Python 定向测试通过；解除 AFK 限制下的 5 分钟实机验证待完成。原生启动器、WGC 二进制文件与游戏桥接仅保留在私有仓库。"
  ]
};
for(const [locale,t] of Object.entries(copy)){
  const pages=window.CELIA_DOCS[locale]?.pages;
  for(const id of ["pet","lancamento"]){
    const page=pages?.find(p=>p.id===id);
    if(page)page.sections.push({title:t[0],text:t[1],items:t.slice(2),links:[{label:"Technical reference (PT-BR)",url:"./PET-POV-V02-REFERENCE.md"}]});
  }
}
})();
