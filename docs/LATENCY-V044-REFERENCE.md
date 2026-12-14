# Latency & observability — V04.1–V04.4

## pt-BR

### Latência V04.1–V04.4 — 14/12/2026

- V04.1: cache local de prompts; V04.2: roteamento conservador de conversas e telemetria; V04.3: aquecimento residente do OmniVoice; V04.4: descoberta MCP única e candidatos experimentais de sementes e condicionamento.
- Dados privados observados: 11 → 6 chamadas LLM em seis cenários V04.1/V04.2; três conversas V04.3 com mediana de 3,875 s e cinco sínteses aprovadas sem rejeição. São amostras distintas, não um benchmark causal.
- O reinício V04.4 confirmou um carregamento do modelo, uma tentativa de aquecimento e uma descoberta MCP (24 ferramentas). A preparação do motor passou de 20,218 s para 16,233 s nessa observação; não é a latência das conversas.
- O Inspector registra fases, tentativas, sementes e contadores explícitos de tokens; exportação persistente local. Dados ausentes do provedor não equivalem a zero.
- Seleção experimental de sementes e cache de condicionamento estão desligados por padrão. A/B acústico na GPU, cache remoto e meta de 3 s ainda não homologados. O código público mantém sua validação vocal própria.

## en

### Latency V04.1–V04.4 — December 14, 2026

- V04.1: local prompt cache; V04.2: conservative conversation routing and telemetry; V04.3: resident OmniVoice warmup; V04.4: single MCP discovery and experimental seed/conditioning candidates.
- Observed private runtime: 11 → 6 LLM calls across six V04.1/V04.2 scenarios; three V04.3 conversations with a 3.875 s median and five approved syntheses without rejection. Different samples, not a causal benchmark.
- The V04.4 restart confirmed one model load, one warmup attempt and one MCP discovery (24 tools). Engine preparation went from 20.218 s to 16.233 s in this observation; this is not conversation latency.
- The Inspector reports stages, attempts, seeds and explicit token counts, with local persistent export. Missing provider counts do not mean zero.
- Experimental seed ranking and conditioning cache are off by default. GPU acoustic A/B, remote cache and the 3 s target remain unverified. Public code retains its own voice validation contract.

## es

### Latencia V04.1–V04.4 — 14/12/2026

- V04.1: caché local de prompts; V04.2: enrutamiento conservador de conversaciones y telemetría; V04.3: calentamiento residente de OmniVoice; V04.4: descubrimiento MCP único y candidatos experimentales de semillas y condicionamiento.
- Datos observados en la instalación privada: 11 → 6 llamadas LLM en seis escenarios V04.1/V04.2; tres conversaciones V04.3 con mediana de 3,875 s y cinco síntesis aprobadas sin rechazos. Son muestras distintas, no una prueba causal.
- El reinicio V04.4 confirmó una carga del modelo, un intento de calentamiento y un descubrimiento MCP (24 herramientas). La preparación pasó de 20,218 s a 16,233 s en esta observación; no es la latencia de conversación.
- Inspector registra etapas, intentos, semillas y recuentos explícitos de tokens, con exportación local persistente. Un dato ausente del proveedor no equivale a cero.
- La selección experimental de semillas y la caché de condicionamiento están desactivadas por defecto. La prueba acústica A/B en GPU, la caché remota y el objetivo de 3 s siguen pendientes. El código público conserva su propia validación de voz.

## ja

### レイテンシ V04.1–V04.4 — 2026年12月14日

- V04.1：ローカルプロンプトキャッシュ。V04.2：保守的な会話ルーティングと計測。V04.3：OmniVoice の常駐ウォームアップ。V04.4：MCP の探索を一度に集約し、シード選択と音声条件付けの実験候補を実装。
- 非公開環境の観測値：V04.1/V04.2 の6シナリオで LLM 呼び出しが11回から6回に。V04.3 の3会話では中央値3.875秒、音声合成5回すべて承認。異なるサンプルであり、因果関係を示す比較ではない。
- V04.4 の再起動でモデル読み込み1回、ウォームアップ1回、MCP 探索1回（24ツール）を確認。観測された音声エンジン準備時間は20.218秒から16.233秒。会話の応答時間とは異なる。
- Inspector は処理段階、試行、シード、明示的なトークン数を記録し、ローカルに永続化・エクスポートする。プロバイダーが値を返さない場合はゼロとみなさない。
- 実験的なシード選択と条件付けキャッシュは既定で無効。GPU での音響 A/B、リモートキャッシュ、3秒目標は未検証。公開版は独自の音声検証契約を維持する。

## zh-CN

### 延迟 V04.1–V04.4 — 2026年12月14日

- V04.1：本地提示词缓存；V04.2：保守的对话路由与遥测；V04.3：OmniVoice 常驻预热；V04.4：单次 MCP 工具发现，以及实验性的种子选择和声音条件缓存。
- 私有环境观测数据：V04.1/V04.2 六个场景的 LLM 调用从11次降至6次；V04.3 三次对话的中位数为3.875秒，五次语音合成全部通过，无拒绝。这些是不同样本，不是因果对照实验。
- V04.4 重启确认模型加载一次、预热一次、MCP 发现一次（24个工具）。此次观测中引擎准备时间由20.218秒降至16.233秒，并非对话响应延迟。
- Inspector 记录阶段、尝试次数、种子和明确返回的 token 计数，支持本地持久化导出。服务商未返回的数据不视为零。
- 实验性种子排序和声音条件缓存默认关闭。GPU 声学 A/B、远程缓存和3秒目标尚未验证。公开代码保留自身的声音验证约定。

## Technical contract

- `CELIA_LATENCY_FAST_PATH=0` restores the legacy conversation routing.
- `CELIA_INSPECTOR_JOURNAL=0` disables the local persistent journal. Loopback-only endpoints: `/debug/observability/snapshot`, `/debug/observability/events`, `/debug/observability/export`, `/debug/observability/omnivoice-status`.
- With a compatible Central IA worker, `READY` requires an approved silent warmup; the client reports startup phases and avoids repeated startup work. The public client retains its existing fail-closed validation and legacy compatibility.
- `CELIA_SEED_RANKER_V044=1` and `CELIA_CONDITIONING_CACHE_V044=1` are experimental Central IA worker flags; default off. No fixed-seed or voice-quality threshold change is claimed.
- 68 automated checks passed in the private development environment and Central IA (50 + 18). 37 targeted automated checks passed in this public checkout. Tests do not prove new acoustic quality or real conversation latency.
- Related implementation: [Central IA](https://github.com/gamekena508-afk/central-ia/commit/694350bde622115da12eccb28102a165aa358e0e). [Local prompt cache V04.1](./PROMPT-CACHE-V041.md).
