
/* December 2026: verified reference architecture and public scope. */
(function () {
  const localized = {
  "pt-BR": {
    "date": "Atualização técnica — 1 de dezembro de 2026",
    "summary": "Arquitetura atual, evidências e limites da distribuição pública.",
    "arch": "Entrada → Workflow → Saída",
    "a": "Texto ou áudio autorizado → VAD/ASR → normalização → arbitragem de turno → contexto, memória e persona → fila Jev/LLM e ferramentas autorizadas → coordenação da fala → TTS aprovado → reprodução, legenda e avatar. FastAPI e WebSocket conectam as superfícies ao núcleo; uma integração não deve iniciar um agente paralelo.",
    "voice": "Voz V3 vigente",
    "v": "O cliente OmniVoice usa a Central IA externa, 10 passos, seeds adaptativas e aceite ECAPA. Somente WAV aprovado pode seguir para reprodução; falha não autoriza voz não verificada. Edge TTS continua opção do pacote público, não a voz oficial. Piper e XTTS são históricos no perfil oficial.",
    "v4": "V4 vocal — pesquisa, não produção",
    "r": "Seleção contextual de especialistas, recibos de entrega/reprodução e revisão auditiva pós-sessão estão em preparação. Replay de 20 casos: V4 e V3 tiveram 15/20 elegíveis e 13/20 aprovações conjuntas; 36 versus 35 tentativas, 2464 versus 2388 ms estimados. Mediana de roteamento V4: 0,0074 ms; P95: 0,0168 ms em 10.000 decisões. Sem síntese nova, sem ganho demonstrado, sem ativação oficial.",
    "audio": "Áudio e ciclo de reprodução",
    "au": "Na V02 de referência, SoundDevice/PortAudio confirma conclusão ou falha da saída local, deduplica dispositivos resolvidos e isola falhas do espelho do caminho do navegador. 44 testes focados passaram; a captura OBS e a sincronização física ainda não foram comprovadas. Pet e superfícies visuais não abrem microfone físico.",
    "assets": "Descoberta: colisão de assets",
    "as": "Dois bundles homônimos, um legado, podiam fazer /assets servir a interface antiga. A correção prioriza frontend/assets, mantém web/assets como fallback e revalida cache. Testes verificam prioridade, mídia independente, 404 e links. O upstream permanece nos créditos.",
    "scope": "Distribuição e status",
    "sc": "O repositório público oferece núcleo portátil, interface, configurações genéricas, cliente de voz e testes. A instalação de referência contém integrações, motor de emoções por frase e experimentos adicionais; não são promessa de disponibilidade neste pacote. Não inclui modelos privados, referências vocais, dados biométricos, credenciais, bots privados nem V4 operacional.",
    "em": "Emoção por frase (V02 de referência)",
    "e": "A evolução recente associa uma emoção ao segmento de fala, separando decisão textual, apresentação e reprodução; a implementação de referência foi modificada em novembro. Não confundir com suporte distribuído no pacote público.",
    "home": "Núcleo conversacional, voz verificada e superfícies desacopladas. Veja a atualização técnica de dezembro.",
    "read": "Arquitetura atual e descobertas",
    "hist": "Histórico de motores: Piper, Edge TTS, XTTS e OmniVoice. Os experimentos anteriores não definem o contrato vigente."
  },
  "en": {
    "date": "Technical update — December 1, 2026",
    "summary": "Current architecture, evidence and public distribution boundaries.",
    "arch": "Input → Workflow → Output",
    "a": "Authorized text/audio → VAD/ASR → normalization → turn arbitration → context, memory and persona → Jev/LLM queue and authorized tools → speech coordination → approved TTS → playback, subtitles and avatar. FastAPI and WebSocket connect presentation surfaces to the core; integrations should not start parallel agents.",
    "voice": "Current V3 voice contract",
    "v": "The OmniVoice client calls an external Central IA service with 10 steps, adaptive seeds and ECAPA approval. Only approved WAVs may be played; failure does not authorize unverified speech. Edge TTS remains a public-package option, not the official voice. Piper and XTTS are historical for the official profile.",
    "v4": "Voice V4 — research, not production",
    "r": "Contextual expert selection, delivery/playback receipts and post-session listening review are being prepared. In a 20-case replay, both V4 and V3 had 15/20 eligible and 13/20 joint approvals; 36 vs 35 attempts, estimated 2464 vs 2388 ms. V4 routing median: 0.0074 ms; P95: 0.0168 ms across 10,000 decisions. No new synthesis, demonstrated improvement or official activation.",
    "audio": "Audio and playback lifecycle",
    "au": "In the reference V02, SoundDevice/PortAudio reports local output completion or failure, deduplicates resolved devices and isolates mirror failures from browser playback. 44 focused tests passed; OBS capture and physical synchronization remain unverified. Pet and visual surfaces do not open physical microphones.",
    "assets": "Finding: asset collision",
    "as": "Two same-named bundles, one obsolete, could make /assets serve the old interface. The fix prioritizes frontend/assets, retains web/assets as fallback and revalidates cache. Tests cover priority, independent media, 404 and links. Upstream remains credited.",
    "scope": "Distribution and status",
    "sc": "The public repository offers the portable core, interface, generic configuration, voice client and tests. The reference installation contains integrations, sentence-level emotion and additional experiments; these are not promises of availability in this package. No private models, voice references, biometric data, credentials, private bots or operational V4 are included.",
    "em": "Sentence-level emotion (reference V02)",
    "e": "Recent work assigns an emotion to a speech segment, separating text decisions, presentation and playback. The reference implementation changed in November; do not confuse this with public package support.",
    "home": "Conversational core, verified voice and decoupled surfaces. See the December technical update.",
    "read": "Current architecture and findings",
    "hist": "Engine history: Piper, Edge TTS, XTTS and OmniVoice. Historical experiments do not define the current contract."
  },
  "es": {
    "date": "Actualización técnica — 1 de diciembre de 2026",
    "summary": "Arquitectura actual, evidencias y límites de distribución.",
    "arch": "Entrada → Flujo → Salida",
    "a": "Texto o audio autorizado → VAD/ASR → normalización → arbitraje de turno → contexto, memoria y persona → cola Jev/LLM y herramientas autorizadas → coordinación de voz → TTS aprobado → reproducción, subtítulos y avatar. FastAPI y WebSocket conectan las superficies al núcleo.",
    "voice": "Contrato vocal V3 vigente",
    "v": "El cliente OmniVoice utiliza Central IA externa, 10 pasos, semillas adaptativas y aprobación ECAPA. Solo se reproduce WAV aprobado. Edge TTS es una opción pública, no la voz oficial. Piper y XTTS son históricos.",
    "v4": "V4 vocal — investigación, no producción",
    "r": "Selección contextual de expertos, recibos de reproducción y revisión auditiva en preparación. Replay de 20 casos: ambas versiones 15/20 elegibles y 13/20 aprobaciones conjuntas; 36 frente a 35 intentos, 2464 frente a 2388 ms estimados. Mediana V4 0,0074 ms; P95 0,0168 ms en 10.000 decisiones. Sin síntesis nueva ni mejora demostrada.",
    "audio": "Audio y reproducción",
    "au": "En la V02 de referencia, SoundDevice/PortAudio confirma salida o fallo, deduplica dispositivos y aísla errores del espejo. 44 pruebas específicas aprobadas; captura OBS y sincronización física no verificadas. Pet no abre micrófono físico.",
    "assets": "Hallazgo: colisión de archivos",
    "as": "Dos bundles con el mismo nombre podían servir la interfaz antigua. Se prioriza frontend/assets, con web/assets como reserva y revalidación de caché. Pruebas de prioridad, medios, 404 y enlaces. Se conservan los créditos originales.",
    "scope": "Distribución y estado",
    "sc": "El repositorio público contiene núcleo portátil, interfaz, configuración genérica, cliente de voz y pruebas. Integraciones privadas, emoción por frase y experimentos de referencia no se garantizan en el paquete. Sin modelos privados, referencias vocales, datos biométricos, credenciales, bots privados ni V4 operativa.",
    "em": "Emoción por frase (V02 de referencia)",
    "e": "La evolución asocia una emoción a cada segmento de voz y separa decisión, presentación y reproducción. No implica disponibilidad pública.",
    "home": "Núcleo conversacional, voz verificada y superficies desacopladas. Actualización técnica de diciembre.",
    "read": "Arquitectura y hallazgos actuales",
    "hist": "Historial: Piper, Edge TTS, XTTS y OmniVoice; los experimentos anteriores no definen el contrato actual."
  },
  "ja": {
    "date": "技術更新 — 2026年12月1日",
    "summary": "現在の構成、検証結果、公開範囲。",
    "arch": "入力 → 処理 → 出力",
    "a": "許可されたテキスト・音声 → VAD/ASR → 正規化 → ターン調停 → 文脈・記憶・人格 → Jev/LLM と許可済みツール → 発話調整 → 承認済みTTS → 再生・字幕・アバター。FastAPI と WebSocket が各表示面を接続します。",
    "voice": "現行の音声 V3",
    "v": "OmniVoice クライアントは外部 Central IA、10ステップ、適応型シード、ECAPA 承認を利用。承認済み WAV のみ再生します。Edge TTS は公開版の選択肢であり公式音声ではありません。Piper と XTTS は履歴です。",
    "v4": "音声 V4 — 研究段階",
    "r": "文脈に基づく専門モデル選択、再生確認、セッション後の聴取評価を準備中。20件のリプレイで V3/V4 とも適格15件、共同承認13件。試行36対35、推定2464対2388 ms。V4のルーティング中央値0.0074 ms、P95 0.0168 ms（1万回）。新規合成・改善実証・本番導入なし。",
    "audio": "音声出力のライフサイクル",
    "au": "参照版 V02 は SoundDevice/PortAudio で再生完了と失敗を確認し、出力先重複を排除。44件の対象テスト成功。OBS 収録と物理同期は未検証。Pet は物理マイクを開きません。",
    "assets": "発見：アセットの衝突",
    "as": "同名の古いバンドルが配信される問題を修正。frontend/assets を優先し、web/assets を予備に使用。キャッシュ再検証、優先順位、メディア、404、リンクのテストを追加。元プロジェクトのクレジットは維持。",
    "scope": "公開範囲",
    "sc": "公開版は移植可能なコア、UI、汎用設定、音声クライアント、テストを提供。参照版の統合機能・文単位の感情・実験は公開版の機能保証ではありません。非公開モデル、音声参照、生体情報、認証情報、非公開ボット、本番 V4 は含みません。",
    "em": "文単位の感情（参照版 V02）",
    "e": "発話区間ごとの感情を決め、テキスト判断・表示・再生を分離する改良。公開版への提供は未保証です。",
    "home": "対話コア、承認済み音声、分離した表示面。12月の技術更新をご覧ください。",
    "read": "現行構成と検証結果",
    "hist": "Piper、Edge TTS、XTTS、OmniVoice の履歴。過去の実験は現行仕様とは異なります。"
  },
  "zh-CN": {
    "date": "技术更新 — 2026年12月1日",
    "summary": "当前架构、验证结果与公开发行范围。",
    "arch": "输入 → 工作流 → 输出",
    "a": "授权文本或音频 → VAD/ASR → 规范化 → 轮次仲裁 → 上下文、记忆和人格 → Jev/LLM 队列与授权工具 → 语音协调 → 审核通过的 TTS → 播放、字幕和虚拟形象。FastAPI 与 WebSocket 连接各展示端。",
    "voice": "当前 V3 语音协议",
    "v": "OmniVoice 客户端使用外部 Central IA、10步、自适应种子和 ECAPA 审核。仅播放通过审核的 WAV；失败不得使用未经验证的语音。Edge TTS 是公开版选项，不是官方声音。Piper 与 XTTS 属于历史阶段。",
    "v4": "语音 V4 — 研究阶段",
    "r": "正在准备上下文专家选择、播放回执和会话后听审。20例回放中 V3 与 V4 均有15例合格、13例联合通过；尝试36对35次，预计2464对2388毫秒。1万次路由决策中 V4 中位0.0074毫秒、P95 0.0168毫秒。没有新合成、已证实改进或正式启用。",
    "audio": "音频播放生命周期",
    "au": "参考版 V02 使用 SoundDevice/PortAudio 确认本地播放完成或失败、去重输出设备并隔离镜像错误。44项专项测试通过；OBS 采集和物理同步未验证。Pet 不打开物理麦克风。",
    "assets": "发现：资源文件冲突",
    "as": "两个同名 bundle 导致旧界面被加载。修复优先使用 frontend/assets，web/assets 作为后备并重新验证缓存。测试覆盖优先级、媒体文件、404和链接。保留原项目署名。",
    "scope": "发行范围与状态",
    "sc": "公开仓库提供可移植核心、界面、通用配置、语音客户端和测试。参考版的集成、句级情绪和实验不代表公开包已支持。不包含私有模型、语音参考、生物识别数据、凭据、私有机器人或已运行的 V4。",
    "em": "句级情绪（参考版 V02）",
    "e": "按语音片段确定情绪，分离文本决策、展示和播放。公开版本尚不保证提供此功能。",
    "home": "对话核心、审核语音与解耦展示端。查看12月技术更新。",
    "read": "当前架构与发现",
    "hist": "历史引擎：Piper、Edge TTS、XTTS、OmniVoice。历史实验不等于当前协议。"
  }
};
  const cognitive = {"pt-BR": ["Reconciliação do cérebro V02", "Jev, memória, persona e autorização MCP continuam no núcleo reativo. O registro cognitivo separa modelos por função; candidatos do 9Router não são promovidos automaticamente. O monólogo é reservado a gravação e live, não ao chat comum. A visão local anterior foi aposentada; a visão remota aguarda homologação.", "Parakeet V3 ONNX — validação de referência", "Em 12 áudios em português, Parakeet INT8 em CPU transcreveu 12/12, com WER de 5,10% e mediana de 428 ms. O motor anterior obteve WER de 15,92% e 260 ms. A amostra é pequena; a integração física e a recarga do backend oficial ainda não foram comprovadas. O pacote público preserva o ASR configurável e não inclui pesos ou ambiente privado.", "Benchmark cognitivo e limites", "17 chamadas sintéticas de triagem no gateway: 9 respostas válidas. O ERNIE respondeu aos cinco papéis textuais simples; o Nemotron Nano Omni acertou uma imagem sintética. Não são resultados de homologação. 112 testes direcionados passaram no checkout de referência. A distribuição pública integra somente o código portátil validado; conserva adaptações próprias e não inclui o ambiente privado."], "en": ["V02 cognitive core reconciliation", "Jev, memory, persona and MCP authorization remain in the reactive core. The cognitive registry separates models by role; gateway candidates are not automatically promoted. Internal monologue is intended for recording and live sessions, not ordinary chat. The previous local vision backend is retired; remote vision awaits validation.", "Parakeet V3 ONNX — reference validation", "On 12 Portuguese audio samples, CPU INT8 Parakeet transcribed 12/12, with 5.10% WER and 428 ms median latency. The previous engine achieved 15.92% WER and 260 ms. This is a small sample; physical integration and official backend reload remain unverified. The public package retains configurable ASR and excludes private weights and runtime.", "Cognitive benchmark and boundaries", "17 synthetic gateway screening calls: 9 valid responses. ERNIE responded to five simple text roles; Nemotron Nano Omni identified one synthetic image. These are not qualification results. 112 targeted tests passed in the reference checkout. The public distribution incorporates only validated portable code and retains its own adaptations."], "es": ["Reconciliación del núcleo cognitivo V02", "Jev, memoria, personalidad y autorización MCP permanecen en el núcleo reactivo. El registro separa modelos por función; los candidatos no se activan automáticamente. El monólogo interno está destinado a grabación y directos, no al chat normal. La visión local anterior se retira; la visión remota está pendiente de validación.", "Parakeet V3 ONNX — validación de referencia", "En 12 audios en portugués, Parakeet INT8 en CPU transcribió 12/12: WER 5,10%, mediana 428 ms. El motor anterior obtuvo WER 15,92% y 260 ms. Muestra pequeña; integración física y recarga oficial sin verificar. El paquete público conserva ASR configurable y no distribuye pesos ni entorno privado.", "Benchmark cognitivo y límites", "17 solicitudes sintéticas: 9 respuestas válidas. ERNIE respondió a cinco funciones textuales sencillas; Nemotron Nano Omni identificó una imagen sintética. No constituye homologación. 112 pruebas específicas aprobadas en la versión de referencia; la distribución pública integra solo código portátil validado."], "ja": ["V02 認知コアの再整理", "Jev、記憶、人格、MCP の認可は反応型コアに残ります。モデル登録は役割別で、候補の自動採用はしません。内部モノローグは収録・配信向けで通常チャットでは無効。旧ローカル視覚を廃止し、リモート視覚は検証待ちです。", "Parakeet V3 ONNX — 参照環境の検証", "ポルトガル語音声12件で CPU INT8 の Parakeet は12/12件、WER 5.10%、中央値428ms。旧エンジンは15.92%、260ms。少数サンプルで、実機入力と正式バックエンド再読み込みは未検証。公開版は ASR 設定を維持し、非公開の重み・実行環境は含みません。", "認知ベンチマークと制限", "合成入力17件中9件が有効。ERNIE は5種類の簡易テキスト課題に応答、Nemotron Nano Omni は合成画像1件を認識。本番承認ではありません。参照環境で112件の対象テストが成功。公開版には検証済みの移植可能なコードのみ反映します。"], "zh-CN": ["V02 认知核心调整", "Jev、记忆、人格和 MCP 授权仍属于反应式核心。模型注册表按角色分离，候选模型不会自动启用。内部独白用于录制和直播，而非普通聊天。旧本地视觉已停用，远程视觉等待验证。", "Parakeet V3 ONNX — 参考环境验证", "12条葡萄牙语音频中，CPU INT8 Parakeet 完成12/12，WER 5.10%，延迟中位数428毫秒；旧引擎为15.92%、260毫秒。样本较少，物理输入与正式后端重载尚未验证。公开版本保留可配置 ASR，不包含私有权重或运行环境。", "认知基准与限制", "17次合成测试请求，9次有效响应。ERNIE 完成5种简单文本任务，Nemotron Nano Omni 识别一张合成图片。不是正式验收。参考版本112项针对性测试通过；公开版本仅集成已验证的可移植代码。"]};
  const petNative = {"pt-BR": ["Pet nativo no Windows — referência", "A janela Electron de referência agora mantém o título Célia Pet e o ID celia.desktop.pet, com registro dinâmico de HWND/PID e verificação Win32. O modo fantasma continua transparente e click-through, sem região de 1×1. O Windows reconheceu a janela real; 37 testes Python e 1 teste de isolamento de mídia passaram. A captura OBS e a integração com detectores específicos não foram homologadas. O launcher Electron nativo não é distribuído neste pacote."], "en": ["Native Windows Pet — reference", "The reference Electron window now preserves the Célia Pet title and celia.desktop.pet ID, with a dynamic HWND/PID registry and Win32 verification. Ghost mode remains transparent and click-through without a 1×1 region. Windows detected the real window; 37 Python tests and one media-isolation test passed. OBS capture and specific external detectors are not qualified. The native Electron launcher is not distributed in this package."], "es": ["Pet nativo en Windows — referencia", "La ventana Electron de referencia conserva el título Célia Pet y el ID celia.desktop.pet, con registro dinámico HWND/PID y verificación Win32. El modo fantasma conserva transparencia y paso de clics sin región de 1×1. Windows detectó la ventana real; se aprobaron 37 pruebas Python y una de aislamiento multimedia. La captura OBS y detectores externos específicos no están homologados. El lanzador Electron nativo no se distribuye en este paquete."], "ja": ["Windows ネイティブ Pet — 参照環境", "参照版 Electron ウィンドウは Célia Pet のタイトルと celia.desktop.pet ID を維持し、HWND/PID を動的に記録して Win32 で検証します。ゴーストモードの透明性とクリック透過を維持し、1×1 領域を使用しません。実際のウィンドウ検出、Python 37件とメディア分離1件のテストに成功。OBS キャプチャと外部検出器は未検証。ネイティブ Electron ランチャーは公開パッケージに含まれません。"], "zh-CN": ["Windows 原生 Pet — 参考环境", "参考版 Electron 窗口保持 Célia Pet 标题及 celia.desktop.pet 标识，动态记录 HWND/PID 并通过 Win32 验证。幽灵模式保持透明及点击穿透，不使用 1×1 区域。Windows 已识别真实窗口；37项 Python 测试与1项媒体隔离测试通过。OBS 捕获及特定外部检测器尚未验收。公开包不包含原生 Electron 启动器。"]};
  const recordingRace = {"pt-BR": ["Gravação de referência — corrida de latência Luna", "A sessão autorizada envia o mesmo prompt, persona, contexto e limite de tokens a GPT-6 Luna Low (temperatura 0,20) e Minimal (0,55). Vence por latência a primeira frase liberável ou, em turno protegido, a primeira resposta completa. Só o vencedor segue para voz, memória e legenda; o cliente encerra a outra requisição. Se ambas falharem antes da seleção, há fallback remoto. A visão segue ordem fixa: Gemini 3.5 Flash Lite → Gemini 3.1 Flash Lite Preview; modelo local desativado. 111 testes direcionados passaram. Em três corridas sintéticas reais, Low venceu 3/3 (seleção em 1,73–2,61 s). Isso não prova ganho sobre chamada individual; duas solicitações podem consumir mais cota. O fluxo de gravação e a configuração específica pertencem à referência privada, não ao pacote público. A ativação no backend oficial e a reprodução real ainda não foram validadas."], "en": ["Reference recording — Luna latency race", "An authorized recording session sends the same prompt, persona, context and token budget to GPT-6 Luna Low (temperature 0.20) and Minimal (0.55). The first releasable sentence wins by latency, or the first complete response on a protected turn. Only the winner reaches voice, memory and captions; the client closes the other request. If both fail before selection, a remote fallback is tried. Vision uses a fixed order: Gemini 3.5 Flash Lite → Gemini 3.1 Flash Lite Preview; local vision is disabled. 111 targeted tests passed. Low won all three real synthetic races (selection 1.73–2.61 s). This does not establish a speedup over a single request; two requests may use more quota. Recording integration and its specific configuration remain in the private reference, not the public package. Official backend activation and physical playback remain unverified."], "es": ["Grabación de referencia — carrera de latencia Luna", "Una sesión autorizada envía el mismo prompt, personalidad, contexto y límite de tokens a GPT-6 Luna Low (temperatura 0,20) y Minimal (0,55). Gana por latencia la primera frase liberable o la primera respuesta completa en turnos protegidos. Solo el ganador llega a voz, memoria y subtítulos; el cliente cierra la otra solicitud. Si ambas fallan antes de seleccionar, se intenta una alternativa remota. La visión sigue un orden fijo: Gemini 3.5 Flash Lite → Gemini 3.1 Flash Lite Preview; visión local desactivada. 111 pruebas específicas aprobadas. Low ganó las tres carreras sintéticas reales (selección 1,73–2,61 s). No demuestra aceleración frente a una sola solicitud; dos pueden consumir más cuota. La integración de grabación y configuración específica pertenecen a la referencia privada, no al paquete público. Activación oficial y reproducción física pendientes."], "ja": ["収録の参照実装 — Luna のレイテンシ競争", "許可された収録セッションは同じプロンプト・人格・文脈・トークン上限で GPT-6 Luna Low（温度0.20）と Minimal（0.55）を並列実行します。最初に解放可能な文、保護対象ターンでは最初の完全な応答が速度で勝ちます。勝者のみ音声・記憶・字幕に渡し、敗者のリクエストをクライアントで閉じます。選択前に両方失敗した場合はリモート代替を試します。視覚は固定順 Gemini 3.5 Flash Lite → Gemini 3.1 Flash Lite Preview、ローカル視覚は無効。対象テスト111件成功、実 API の合成テスト3件すべて Low が勝利（選択1.73～2.61秒）。単独呼び出しより高速とは未証明で、使用量が増える可能性があります。収録統合と専用設定は非公開参照版のもので公開パッケージには含みません。正式バックエンドでの有効化・実際の再生は未検証です。"], "zh-CN": ["录制参考实现 — Luna 延迟竞速", "经授权的录制会话向 GPT-6 Luna Low（温度0.20）和 Minimal（0.55）发送相同提示词、人格、上下文和令牌预算。按延迟选择首个可释放的句子，受保护轮次则选择首个完整响应。仅获胜响应进入语音、记忆和字幕；客户端关闭另一请求。若选择前两路均失败，则尝试远程备用。视觉采用固定顺序：Gemini 3.5 Flash Lite → Gemini 3.1 Flash Lite Preview，本地视觉禁用。111项针对性测试通过；3次真实网关合成竞速均由 Low 获胜（选择耗时1.73–2.61秒）。尚未证明比单次请求更快，双请求可能增加额度消耗。录制集成及专用配置属于私有参考实现，不包含在公开包内。正式后端启用与实际播放尚未验证。"]};
  for (const [locale, t] of Object.entries(localized)) {
    const data = window.CELIA_DOCS[locale];
    const page = id => data.pages.find(p => p.id === id);
    const section = (title,text) => ({title,text});
    const link = {label:t.read,page:"atualizacao-20261201"};
    const architecture = section(t.arch,t.a);
    const voice = section(t.voice,t.v);
    const research = section(t.v4,t.r);
    const audio = section(t.audio,t.au);
    const assets = section(t.assets,t.as);
    const scope = section(t.scope,t.sc);
    const emotion = section(t.em,t.e);
    const c = cognitive[locale];
    const pn = petNative[locale];
    page("pet").sections.push(section(pn[0], pn[1]));
    const brain = section(c[0], c[1]);
    const asr = section(c[2], c[3]);
    const benchmark = section(c[4], c[5]);
    const rr = recordingRace[locale];
    const race = section(rr[0], rr[1]);
    page("arquitetura").sections = [architecture,brain,asr,benchmark,race,scope,emotion,audio,assets];
    page("fluxo").sections = [architecture,brain,asr,race,voice,audio,emotion];
    page("voz").summary = t.v;
    page("voz").sections = [voice,research,section(page("voz").title,t.hist),audio];
    page("lancamento").sections = [scope,{title:t.date,text:t.summary,links:[link]}];
    page("inicio").sections = [scope,{title:t.date,text:t.home,links:[link]}];
    page("diagnostico").sections.unshift(assets,audio,brain,asr,benchmark,race);
    page("settings-v3").sections.push(assets);
    data.home.support = t.home;
    for (const f of data.home.features || []) {
      if(f.page === "arquitetura") f.text = t.a;
      if(f.page === "voz") f.text = t.v;
    }
    data.home.features.unshift({page:"atualizacao-20261201",title:t.read,text:t.summary,image:"assets/feature-arquitetura.webp"});
    data.pages.push({id:"atualizacao-20261201",title:t.read,kicker:t.date,summary:t.summary,group:"core",sections:[architecture,brain,asr,benchmark,race,voice,research,audio,emotion,assets,scope]});
  }
})();
