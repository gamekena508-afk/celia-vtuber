/* Conversational V6 reference — public documentation, not a runtime port. */
(function () {
  const common = [
    ["5.437","2.485","3.125","2.578"],
    ["7.703","3.062","3.086","4.406"],
    ["15/20","16/20","19/20","14/20"],
    ["0/20","17/20","5/20","14/20"]
  ];
  const strings = {
    "pt-BR": {title:"Conversação V6 — streaming seletivo",summary:"Arquitetura de referência aprovada em 10/12/2026; benchmark e limitações.",kicker:"Arquitetura · 10/12/2026",architecture:"Como funciona",flow:"Frases completas de oito ou mais palavras seguem imediatamente à síntese. Frases de seis ou sete palavras podem aguardar até 0,45 s para agrupar caudas curtas. Apenas trabalhos FIFO ainda não iniciados podem receber uma cauda compatível. Uma síntese por vez, um player e confirmação de reprodução.",bench:"Benchmark medido",labels:["Da mensagem digitada ao primeiro áudio (s)","Do fim da fala ao primeiro áudio (s)","Respostas completas","Streaming antecipado"],old:"Antiga",scope:"Dez textos e dez áudios por versão. V4–V6: modelos reais em ambiente isolado, contexto reduzido e player simulado; antiga: rota do servidor. Medianas entre casos com áudio.",limits:"Resultados e limites",detail:"V6: 14 completas, 5 parciais, 1 sem resposta. Uma parcial foi pontuação isolada no teste (15/20 completas lexicalmente). 192 regressões passaram na referência. Pior espera até áudio: 19,391 s; timeout LLM: 30,296 s. A arquitetura foi aprovada, não as metas de desempenho. Avaliador vocal, fallback e sementes são trabalhos independentes. O pipeline não foi portado à distribuição pública."},
    "en": {title:"Conversation V6 — selective streaming",summary:"Reference architecture approved December 10, 2026; measured results and limitations.",kicker:"Architecture · December 10, 2026",architecture:"Pipeline",flow:"Complete segments of eight or more words are dispatched immediately. Six- or seven-word segments may wait up to a nominal 0.45 s for a short tail. Only compatible pending FIFO jobs may absorb a tail. One synthesis lane, one player, correlated playback acknowledgements.",bench:"Measured benchmark",labels:["Typed input to first audio (s)","End of speech to first audio (s)","Complete responses","Early streaming"],old:"Earlier",scope:"Ten text and ten audio inputs per version. V4–V6: real models, isolated harness, reduced context and simulated playback; earlier: server route. Medians of cases producing audio.",limits:"Results and limits",detail:"V6: 14 complete, 5 partial, 1 unanswered. One partial came from punctuation-only synthesis in the harness (15/20 lexically complete). 192 targeted tests passed in the reference environment. Worst first-audio wait 19.391 s; LLM timeout 30.296 s. Architecture approval is not performance approval. Voice evaluation, fallback and seed selection are independent work. This pipeline is not ported to the public runtime."},
    "es": {title:"Conversación V6 — streaming selectivo",summary:"Arquitectura de referencia aprobada el 10/12/2026; mediciones y límites.",kicker:"Arquitectura · 10/12/2026",architecture:"Flujo",flow:"Los segmentos completos de ocho palabras o más se liberan inmediatamente. Los de seis o siete pueden esperar hasta 0,45 s nominales. Solo se agrupan colas cortas en trabajos FIFO compatibles aún no iniciados. Una síntesis, un reproductor y confirmación de reproducción.",bench:"Benchmark medido",labels:["Texto al primer audio (s)","Fin de voz al primer audio (s)","Respuestas completas","Streaming anticipado"],old:"Anterior",scope:"Diez textos y diez audios por versión. V4–V6: modelos reales, entorno aislado, contexto reducido y reproducción simulada; anterior: ruta del servidor. Medianas de casos con audio.",limits:"Resultados y límites",detail:"V6: 14 completas, 5 parciales, 1 sin respuesta; una parcial por puntuación aislada (15/20 completas léxicamente). 192 pruebas en la referencia. Peor espera 19,391 s; timeout LLM 30,296 s. Se aprobó la arquitectura, no las metas. Evaluador, fallback y semillas son trabajos independientes. No incorporado al runtime público."},
    "ja": {title:"会話 V6 — 選択的ストリーミング",summary:"2026年12月10日に承認された参照アーキテクチャと実測結果。",kicker:"アーキテクチャ · 2026年12月10日",architecture:"処理フロー",flow:"8語以上の完成した区間は即時送信。6〜7語は短い末尾を結合するため最大0.45秒（公称）待機できる。未開始の互換FIFOジョブのみ結合する。単一の合成レーンとプレイヤー、再生確認を維持。",bench:"実測ベンチマーク",labels:["文字入力から最初の音声 (秒)","発話終了から最初の音声 (秒)","完全な応答","先行ストリーミング"],old:"旧版",scope:"各版でテキスト10件、音声10件。V4–V6は実モデル・隔離環境・短縮コンテキスト・模擬再生。旧版はサーバー経路。音声生成成功例の中央値。",limits:"結果と制約",detail:"V6は完全14、部分5、無応答1。句読点のみの試験の影響を除けば語彙内容は15/20完全。参照環境で192テスト合格。最大待ち19.391秒、LLMタイムアウト30.296秒。承認は構成のみで性能目標ではない。音声評価、予備モデル、シード選択は別課題。公開ランタイムには未移植。"},
    "zh-CN": {title:"对话 V6 — 选择性流式处理",summary:"2026年12月10日批准的参考架构与实测结果。",kicker:"架构 · 2026年12月10日",architecture:"处理流程",flow:"八词以上的完整片段立即发送。六至七词的片段可等待标称0.45秒以合并短尾句。仅合并兼容且尚未开始的FIFO任务。保持单一合成通道、单一播放器及播放确认。",bench:"实测基准",labels:["文字输入至首段音频（秒）","发言结束至首段音频（秒）","完整回复","提前流式输出"],old:"旧版",scope:"每版10个文本、10个音频。V4–V6采用真实模型、隔离环境、精简上下文及模拟播放；旧版为服务器路径。延迟为成功生成音频样本的中位数。",limits:"结果与限制",detail:"V6：14完整、5部分、1无回复。排除仅标点的测试误差后词汇内容完整15/20。参考环境192项测试通过。首段音频最慢19.391秒，LLM超时30.296秒。批准的是架构，不是性能目标。语音评估、备用模型和种子选择独立进行。尚未移植到公开运行时。"}
  };
  for (const [locale,t] of Object.entries(strings)) {
    const data = window.CELIA_DOCS[locale];
    if (!data || data.pages.some(p=>p.id==="conversa-v6")) continue;
    const page={id:"conversa-v6",group:"core",title:t.title,summary:t.summary,kicker:t.kicker,sections:[
      {title:t.architecture,text:t.flow},
      {title:t.bench,text:t.scope,items:t.labels.map((label,i)=>label+": "+[t.old,"V4","V5","V6"].map((v,j)=>v+" "+common[i][j]).join(" · "))},
      {title:t.limits,text:t.detail}
    ]};
    const idx=data.pages.findIndex(p=>p.id==="asr-v5");
    data.pages.splice(idx<0?data.pages.length:idx+1,0,page);
    for (const id of ["arquitetura","fluxo","inicio","lancamento"]) {
      const target=data.pages.find(p=>p.id===id);
      if(target)target.sections.push({title:t.title,text:t.summary,links:[{label:t.title,page:page.id}]});
    }
  }
})();
