/* ASR V5: measured reference architecture, public documentation only. */
(function () {
 const pages = {
  "pt-BR": {
    "title": "ASR V5 — Transcrição cruzada",
    "summary": "Sistema anti-alucinação na Célia V02 de referência, com Parakeet, Web Speech API e seleção S04 + S02-B.",
    "kicker": "Arquitetura de áudio · 08/12/2026",
    "sections": [
      {
        "title": "Arquitetura implementada",
        "text": "O áudio autorizado é reconhecido em paralelo por Parakeet local e Web Speech API no navegador. O alinhamento compara palavras; S04 resolve substituições e S02-B resolve presença e ausência. Filtro e autocomplete operam sobre palavras observadas, antes do roteador entregar um texto único.",
        "images": [
          {
            "src": "img/asr-v5-flow.svg",
            "alt": "Fluxo de transcrição cruzada V5",
            "caption": "Diagrama técnico da implementação de referência."
          }
        ]
      },
      {
        "title": "Política de divergência",
        "text": "D é a distância de edição entre sequências de palavras dividida pelo maior comprimento. Até 20%: cruzamento normal; acima de 20% até 40%: correções com evidência adicional; acima de 40%: priorizar Web Speech integral. Frases curtas recebem tratamento especial. Consenso passa sem alterações; se um motor estiver indisponível, usar o outro. Os cortes são parâmetros iniciais.",
        "code": "D = edit_distance(tokens_a, tokens_b) / max(1, len(tokens_a), len(tokens_b))",
        "language": "python"
      },
      {
        "title": "Filtro e autocomplete",
        "text": "O filtro considera palavras extras isoladas e o histórico por categoria. A complementação recupera palavras existentes na hipótese do navegador, entre âncoras de alinhamento. Não gera tokens livres. A política registra origem, divergência e alterações. A preferência inicial pelo navegador se baseia em menos inserções históricas; não implica que ele seja sempre o mais preciso."
      },
      {
        "title": "Benchmark medido — 16 áudios novos",
        "text": "216 palavras, referências de roteiros sintéticos não revisadas por escuta. Os dois reconhecedores completaram 16/16 áudios.",
        "items": [
          "Parakeet: 13 erros, WER 6,02% (5 inserções, 1 omissão, 7 substituições).",
          "Web Speech API: 14 erros, WER 6,48% (3 inserções, 2 omissões, 9 substituições).",
          "S02-B, S04 e V5: 11 erros cada, WER 5,09% (3 inserções, 1 omissão, 7 substituições).",
          "V5: 10/16 frases exatas; 9 consensos e 7 cruzamentos; zero tokens não observados nos dois ASRs.",
          "Replay anterior, 468 palavras: Parakeet 38, Web Speech 36, S02-B 30, S04/V5 29 erros."
        ]
      },
      {
        "title": "Tempo e integração",
        "text": "No streaming dos 16 novos áudios, mediana pós-fala de 0,734 s e P95 de 0,766 s. Seletor V5: mediana 0,000513 s e P95 de 0,031011 s. 52 testes automatizados passaram; broker de referência ativo e endpoints normal e streaming verificados com áudio sintético. Não confundir esses resultados com captura física em sessão real."
      },
      {
        "title": "Limites e evolução",
        "text": "O ganho medido vem do cruzamento sobre as saídas individuais. Filtro e autocomplete passaram nos testes específicos, mas não fizeram edições adicionais nos áudios avaliados. Não houve divergência extrema no novo lote. A distribuição pública mantém o ASR configurável: pesos, perfis de treinamento, dados de laboratório e integração exclusiva não são distribuídos. Esta página documenta a arquitetura de referência, não uma promessa de disponibilidade no pacote público."
      },
      {
        "title": "Créditos",
        "text": "Criador e mantenedor: Julian-shin (@gamekena508-afk). Base original: Open-LLM-VTuber, Yi-Ting Chiu e colaboradores (MIT)."
      }
    ]
  },
  "en": {
    "title": "ASR V5 — Cross-transcription",
    "summary": "Reference Célia V02 anti-hallucination pipeline with Parakeet, Web Speech API and S04 + S02-B.",
    "kicker": "Audio architecture · December 8, 2026",
    "sections": [
      {
        "title": "Implemented architecture",
        "text": "Authorized audio is recognized in parallel by local Parakeet and browser Web Speech API. S04 resolves substitutions and S02-B resolves word presence or absence. The filter and completion layer use observed tokens before a router delivers one transcript.",
        "images": [
          {
            "src": "img/asr-v5-flow.svg",
            "alt": "V5 cross-transcription flow",
            "caption": "Reference implementation diagram."
          }
        ]
      },
      {
        "title": "Divergence policy",
        "text": "Word edit distance divided by the longer token sequence: up to 20% normal crossing, over 20% through 40% stronger evidence for corrections, above 40% prefer the full browser transcript. Short utterances have special handling. Identical outputs pass unchanged; an available engine handles failures. Initial tunable thresholds.",
        "code": "D = edit_distance(tokens_a, tokens_b) / max(1, len(tokens_a), len(tokens_b))",
        "language": "python"
      },
      {
        "title": "Anti-hallucination and completion",
        "text": "Historical evidence supports removing isolated extra tokens and recovering missing browser tokens between alignment anchors. No freely generated words. Provenance and decisions are recorded. Browser preference follows lower historical insertions, not guaranteed accuracy."
      },
      {
        "title": "Measured benchmark",
        "text": "16 new synthetic audio samples, 216 reference words, scripts not independently listening-reviewed.",
        "items": [
          "Parakeet: 13 errors, 6.02% WER (5 insertions, 1 deletion, 7 substitutions).",
          "Web Speech: 14 errors, 6.48% WER (3/2/9).",
          "S02-B, S04 and V5: 11 errors each, 5.09% WER (3/1/7).",
          "V5: 10/16 exact sentences, 9 agreements, 7 crossings, zero unobserved tokens.",
          "Earlier 468-word replay: 38 / 36 / 30 / 29 / 29 errors respectively."
        ]
      },
      {
        "title": "Latency and integration",
        "text": "Post-speech median 0.734 s, P95 0.766 s; V5 selector median 0.000513 s, P95 0.031011 s. All 52 automated tests passed. Reference broker and normal/streaming endpoints verified using synthetic audio, not physical microphone sessions."
      },
      {
        "title": "Scope and limits",
        "text": "Measured gains come from crossing the raw transcripts. Filter and completion passed targeted tests but made no additional edits on the evaluated audio. No extreme divergence in the new set. Public distribution retains configurable ASR; private model weights, profiles, training data and exclusive runtime are not included."
      },
      {
        "title": "Credits",
        "text": "Creator and maintainer: Julian-shin (@gamekena508-afk). Original foundation: Open-LLM-VTuber, Yi-Ting Chiu and contributors (MIT)."
      }
    ]
  },
  "es": {
    "title": "ASR V5 — Transcripción cruzada",
    "summary": "Arquitectura de referencia con Parakeet, Web Speech API y S04 + S02-B.",
    "kicker": "Arquitectura de audio · 8/12/2026",
    "sections": [
      {
        "title": "Flujo implementado",
        "text": "Dos reconocedores procesan audio autorizado en paralelo. S04 decide sustituciones; S02-B decide presencia o ausencia. Filtro, completado y enrutador entregan una transcripción.",
        "images": [
          {
            "src": "img/asr-v5-flow.svg",
            "alt": "Flujo ASR V5",
            "caption": "Diagrama de referencia."
          }
        ]
      },
      {
        "title": "Política de divergencia",
        "text": "Distancia de edición por palabra dividida por la mayor longitud: hasta 20% cruce normal; 20–40% evidencia adicional; más de 40% preferencia por la transcripción íntegra del navegador. Umbrales iniciales ajustables; tratamiento especial para frases cortas y fallo de un motor.",
        "code": "D = edit_distance(tokens_a, tokens_b) / max(1, len(tokens_a), len(tokens_b))",
        "language": "python"
      },
      {
        "title": "Filtro y completado",
        "text": "El historial ayuda a eliminar palabras extra y recuperar palabras del navegador entre anclas del alineamiento. No se generan palabras libres; se registra la procedencia."
      },
      {
        "title": "Resultados medidos",
        "text": "16 audios sintéticos nuevos, 216 palabras; guiones sin revisión auditiva independiente.",
        "items": [
          "Parakeet: 13 errores (6,02% WER).",
          "Web Speech: 14 errores (6,48%).",
          "S02-B, S04 y V5: 11 errores cada uno (5,09%). V5: 3 inserciones, 1 omisión, 7 sustituciones.",
          "V5: 10/16 frases exactas; 9 consensos y 7 cruces; cero tokens ajenos a las hipótesis.",
          "Replay anterior, 468 palabras: 38, 36, 30, 29 y 29 errores, respectivamente."
        ]
      },
      {
        "title": "Tiempo y alcance",
        "text": "Mediana después del habla 0,734 s; P95 0,766 s. Selector: mediana 0,000513 s, P95 0,031011 s. 52 pruebas aprobadas; broker y streaming verificados con audio sintético. El filtro y completado no añadieron correcciones en el conjunto evaluado; no hubo divergencia extrema en el lote nuevo. La edición pública no distribuye pesos, datos ni entorno exclusivo."
      },
      {
        "title": "Créditos",
        "text": "Creador y mantenedor: Julian-shin (@gamekena508-afk). Base original: Open-LLM-VTuber, Yi-Ting Chiu y colaboradores (MIT)."
      }
    ]
  },
  "ja": {
    "title": "ASR V5 — クロス転写",
    "summary": "Parakeet、Web Speech API、S04 + S02-B による参照版の音声認識。",
    "kicker": "音声アーキテクチャ · 2026年12月8日",
    "sections": [
      {
        "title": "実装済みの処理",
        "text": "許可された音声を2つの認識器で並列処理し、S04が置換、S02-Bが単語の有無を選択します。フィルターと補完の後、単一の転写結果を返します。",
        "images": [
          {
            "src": "img/asr-v5-flow.svg",
            "alt": "ASR V5 の処理フロー",
            "caption": "参照実装の概念図。"
          }
        ]
      },
      {
        "title": "不一致の処理",
        "text": "単語編集距離を長い方の単語数で正規化します。20%以下は通常の融合、20〜40%は追加の根拠、40%超はブラウザ全体の出力を優先します。短文や片方の障害は別途処理します。閾値は初期設定です。",
        "code": "D = edit_distance(tokens_a, tokens_b) / max(1, len(tokens_a), len(tokens_b))",
        "language": "python"
      },
      {
        "title": "フィルターと補完",
        "text": "履歴と位置合わせに基づいて余分な単語を除去し、ブラウザに実在する単語を復元します。自由な単語生成は行いません。"
      },
      {
        "title": "測定結果",
        "text": "新規合成音声16件、216語。参照台本は聴取による独立確認をしていません。",
        "items": [
          "Parakeet: 13誤り、WER 6.02%。",
          "Web Speech: 14誤り、6.48%。",
          "S02-B、S04、V5: 各11誤り、5.09%。V5は挿入3、脱落1、置換7。",
          "V5: 完全一致10/16、合意9、融合7。両認識結果にない単語は0。",
          "以前の468語の再生評価: 38、36、30、29、29誤り。"
        ]
      },
      {
        "title": "遅延と範囲",
        "text": "発話終了後中央値0.734秒、P95 0.766秒。選択処理中央値0.000513秒、P95 0.031011秒。52テスト成功。合成音声で通常・ストリーミング経路を確認しました。新しいフィルターと補完は評価音声で追加修正を行わず、極端な不一致も新規集合にはありませんでした。公開版には非公開の重み、データ、専用実行環境は含まれません。"
      },
      {
        "title": "クレジット",
        "text": "制作者・メンテナー: Julian-shin (@gamekena508-afk)。元の基盤: Open-LLM-VTuber、Yi-Ting Chiu と貢献者 (MIT)。"
      }
    ]
  },
  "zh-CN": {
    "title": "ASR V5 — 交叉转录",
    "summary": "参考版使用 Parakeet、Web Speech API 和 S04 + S02-B。",
    "kicker": "音频架构 · 2026年12月8日",
    "sections": [
      {
        "title": "已实现流程",
        "text": "两个识别器并行处理经授权的音频。S04 决定替换，S02-B 决定词语保留或缺失。过滤、补全和路由最终输出一条转录。",
        "images": [
          {
            "src": "img/asr-v5-flow.svg",
            "alt": "ASR V5 流程",
            "caption": "参考实现示意图。"
          }
        ]
      },
      {
        "title": "分歧策略",
        "text": "按词编辑距离除以较长序列长度。20%以内正常交叉，20%至40%需要更多证据，超过40%优先浏览器完整结果。短句和单引擎故障单独处理；阈值是可调整的初始配置。",
        "code": "D = edit_distance(tokens_a, tokens_b) / max(1, len(tokens_a), len(tokens_b))",
        "language": "python"
      },
      {
        "title": "过滤与补全",
        "text": "依据历史及对齐信息删除多余词，恢复浏览器已有的词。不自由生成单词，并记录来源。"
      },
      {
        "title": "实测结果",
        "text": "16段新合成音频，216个参考词，脚本未经独立听审。",
        "items": [
          "Parakeet：13个错误，WER 6.02%。",
          "Web Speech：14个错误，6.48%。",
          "S02-B、S04、V5：均为11个错误，5.09%。V5 插入3、遗漏1、替换7。",
          "V5：10/16句完全正确，9次一致、7次交叉；未观察到的词为0。",
          "此前468词重放：错误数分别为38、36、30、29、29。"
        ]
      },
      {
        "title": "延迟及范围",
        "text": "语音结束后中位数0.734秒，P95 0.766秒；选择器中位数0.000513秒，P95 0.031011秒。52项自动测试通过，合成音频验证了普通及流式接口。过滤与补全在已评估音频中没有额外修改，新批次无极端分歧。公开版本不包含私有权重、数据或专用运行环境。"
      },
      {
        "title": "致谢",
        "text": "创建者与维护者：Julian-shin (@gamekena508-afk)。原始基础：Open-LLM-VTuber，Yi-Ting Chiu 与贡献者（MIT）。"
      }
    ]
  }
};
 for (const [locale, page] of Object.entries(pages)) {
   const data = window.CELIA_DOCS[locale];
   if (!data) continue;
   const id = "asr-v5";
   if (data.pages.some(p => p.id === id)) continue;
   const entry = {id,group:"core",...page};
   const idx = data.pages.findIndex(p => p.id === "fluxo");
   data.pages.splice(idx < 0 ? data.pages.length : idx+1,0,entry);
   for (const ref of ["arquitetura","fluxo","inicio","lancamento"]) {
     const target = data.pages.find(p => p.id === ref);
     if (target) target.sections.push({title:page.title,text:page.summary,links:[{label:page.title,page:id}]});
   }
 }
})();
