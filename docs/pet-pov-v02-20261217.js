(function(){
const copy={
  "pt-BR":[
    "Modo Pet POV V02 — Captura GPU e OBS (17/12/2026)",
    "Na referência privada, uma única captura GPU (WGC + Electron 45+ sharedTexture) alimenta simultaneamente a prévia na aba POV e o fundo do Pet principal, desacoplada de bots ou servidores externos e sem abrir um segundo Pet.",
    "Fluxo contínuo binário /stream (cabeçalho de 24 bytes + JPEG de até 256 KiB) e /live-state no relay loopback autenticado; POST /cancel preserva o fundo já aplicado, que só é limpo via POST /remove-background.",
    "No Windows, Ctrl + Shift + Espaço envia o Pet para trás (HWND_BOTTOM) em vez de petWindow.hide(), preservando a captura no OBS e evitando congelamento de DWM ou queda do POV.",
    "Correções medidas de composição e GPU: sem transform em #root, uso de backgroundColor contra loops de resize, texSubImage2D sem getError por frame e fallback em did-finish-load.",
    "Validação privada: 15/15 testes Node POV, teste do atalho de visibilidade, smoke do relay e 51/51 testes Python focados aprovados; homologação estendida de 5 minutos em partida real pendente. Lançador nativo, binário WGC e integração de jogo ficam apenas no repositório privado."
  ],
  "en":[
    "Pet POV Mode V02 — GPU Capture & OBS (Dec 17, 2026)",
    "In the private reference, a single GPU capture pipeline (WGC + Electron 45+ sharedTexture) feeds both the POV tab preview and the main Pet background without opening a second Pet or depending on game bots.",
    "Authenticated loopback relay serves binary /stream frames (24-byte header + JPEG up to 256 KiB) and /live-state; POST /cancel keeps an already applied background intact until explicit POST /remove-background.",
    "On Windows, Ctrl + Shift + Space sends the Pet behind other windows (HWND_BOTTOM) instead of calling petWindow.hide(), keeping OBS window capture alive and avoiding DWM freeze.",
    "Measured compositor and GPU fixes: no root CSS transform, backgroundColor instead of background shorthand to avoid resize loops, texSubImage2D without per-frame getError, and did-finish-load surface fallback.",
    "Private validation: 15/15 Node POV tests, visibility shortcut test, relay smoke check, and 51/51 focused Python tests passed; extended 5-minute live gameplay verification remains pending. Native launcher, WGC binary, and game bridge remain private-only."
  ],
  "es":[
    "Modo Pet POV V02 — Captura GPU y OBS (17/12/2026)",
    "En la referencia privada, una única captura GPU (WGC + Electron 45+ sharedTexture) alimenta la vista previa en la pestaña POV y el fondo del Pet principal sin abrir un segundo Pet ni depender de bots externos.",
    "El relay loopback autenticado entrega tramas binarias /stream (cabecera de 24 bytes + JPEG de hasta 256 KiB) y /live-state; POST /cancel conserva el fondo ya aplicado hasta una llamada explícita a POST /remove-background.",
    "En Windows, Ctrl + Shift + Espacio envía el Pet al fondo (HWND_BOTTOM) en lugar de usar petWindow.hide(), manteniendo viva la captura en OBS y evitando congelamientos DWM.",
    "Correcciones medidas de composición y GPU: sin transform en #root, uso de backgroundColor contra bucles de resize, texSubImage2D sin getError por fotograma y fallback en did-finish-load.",
    "Validación privada: 15/15 pruebas Node POV, prueba del atajo de visibilidad, smoke del relay y 51/51 pruebas Python enfocadas aprobadas; validación extendida de 5 minutos en partida real pendiente. El lanzador nativo, el binario WGC y la integración de juego permanecen solo en el repositorio privado."
  ],
  "ja":[
    "Pet POV モード V02 — GPU キャプチャと OBS 連携（2026年12月17日）",
    "非公開リファレンスでは、単一の GPU キャプチャ（WGC + Electron 45+ sharedTexture）が POV タブのプレビューとメイン Pet 背景を同時に供給し、2つ目の Pet や外部ボットへの依存を排除しています。",
    "認証済みループバックリレーがバイナリ /stream（24バイトヘッダ + 最大 256 KiB JPEG）と /live-state を配信し、POST /cancel は適用済み背景を解除せず POST /remove-background のみで削除します。",
    "Windows では Ctrl + Shift + Space で petWindow.hide() の代わりに HWND_BOTTOM へ背面配置し、OBS のウィンドウキャプチャ維持と DWM 停止防止を両立しています。",
    "計測済みの描画・GPU 改善：#root の CSS transform 削除、resize ループを防ぐ backgroundColor 使用、フレームごとの getError なしの texSubImage2D、did-finish-load 復帰フォールバック。",
    "非公開検証：Node POV テスト 15/15、可視性ショートカット検証、リレースモーク、Python テスト 51/51 に合格。実環境での5分間連続検証は保留中。ネイティブランチャー、WGC バイナリ、ゲーム連携は公開パッケージに含まれません。"
  ],
  "zh-CN":[
    "Pet POV 模式 V02 — GPU 捕获与 OBS 兼容（2026年12月17日）",
    "在私有参考实现中，单个 GPU 捕获管线（WGC + Electron 45+ sharedTexture）同时驱动 POV 标签页预览与主 Pet 背景，无需打开第二个 Pet，也不依赖外部机器人或服务器。",
    "受鉴权的回环中继提供二进制 /stream（24 字节头 + 最大 256 KiB JPEG）与 /live-state；POST /cancel 不会撤销已应用的背景，仅通过 POST /remove-background 显式移除。",
    "在 Windows 上，Ctrl + Shift + Space 将 Pet 窗口置于底层（HWND_BOTTOM）而非调用 petWindow.hide()，从而保持 OBS 窗口捕获活跃并避免 DWM 冻结。",
    "已验证的合成与 GPU 修复：移除 #root 的 CSS transform、改用 backgroundColor 避免 resize 循环、texSubImage2D 去除逐帧 getError 检查，以及 did-finish-load 表面回退。",
    "私有验证：15/15 项 Node POV 测试、可见性快捷键测试、中继冒烟测试与 51/51 项 Python 定向测试通过；5 分钟实机游玩扩展验证待完成。原生启动器、WGC 二进制文件与游戏桥接仅保留在私有仓库。"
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
