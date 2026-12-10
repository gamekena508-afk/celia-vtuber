# Conversação V6 — arquitetura de referência (10/12/2026)

A arquitetura V6 da implementação de referência foi aprovada pelo mantenedor. Isso não significa que todas as metas de latência e confiabilidade foram atingidas. O pipeline abaixo é documentação da referência privada, **não uma funcionalidade já integrada à distribuição pública**.

## Fluxo de conversação

Entrada de texto ou ASR → normalização contextual → filtro determinístico de comandos → LLM em streaming → segmentação natural → fila FIFO de síntese → reprodução ordenada por um único player → confirmação de entrega.

- Trechos completos de oito ou mais palavras são liberados imediatamente. Trechos de seis ou sete palavras podem aguardar até 0,45 s (janela nominal) para agrupar uma cauda curta.
- Uma cauda de uma a cinco palavras só pode ser anexada ao último trabalho de síntese ainda não iniciado, compatível com o mesmo turno, metadados e destino. Não se reescreve áudio já iniciado.
- Aquecimento verifica os ativos e produz uma fala de teste aprovada antes da conversação. A fila mantém uma síntese por vez e permite sobreposição de geração e reprodução.
- Correções ASR específicas exigem contexto e, quando necessário, corroboração do segundo reconhecedor. Não se aplica substituição global a palavras ambíguas.
- O avaliador vocal e orçamento de tentativas permanecem inalterados nesta versão (ECAPA 0,62, até oito candidatos). A telemetria distingue abertura do stream, primeiro token e fim da geração.

## Benchmark comparativo

Dez entradas de texto e dez gravações de voz por versão. A versão antiga foi medida pela rota do servidor; V4–V6 em ambiente isolado, com modelos reais, contexto reduzido e reprodução simulada. As medianas de latência consideram os casos com áudio disponível. Não são tempos de reprodução física nem garantias da distribuição pública.

| Métrica | Antiga | V4 | V5 | V6 |
|---|---:|---:|---:|---:|
| Mensagem digitada até primeiro áudio (s) | 5,437 | 2,485 | 3,125 | 2,578 |
| Fim da fala até primeiro áudio (s) | 7,703 | 3,062 | 3,086 | 4,406 |
| ASR (s) | 0,742 | 0,711 | 0,703 | 0,726 |
| LLM após entrada digitada (s) | 1,935 | 1,632 | 1,367 | 1,351 |
| LLM após entrada falada (s) | 1,848 | 1,156 | 1,148 | 1,289 |
| Síntese do primeiro trecho, entrada digitada (s) | 1,626 | 1,086 | 1,312 | 1,110 |
| Síntese do primeiro trecho, entrada falada (s) | 2,433 | 1,218 | 1,219 | 1,415 |
| Respostas completas (bruto) | 15/20 | 16/20 | 19/20 | 14/20 |
| Streaming antecipado | 0/20 | 17/20 | 5/20 | 14/20 |

V6: 14 respostas completas, cinco parciais e uma sem resposta. Uma parcial foi causada pelo teste tentar sintetizar pontuação isolada, que o servidor normalmente trata sem áudio; desconsiderando apenas esse artefato, 15/20 respostas com conteúdo lexical completo. A pior espera até primeiro áudio foi 19,391 s e uma requisição LLM falhou após 30,296 s sem primeiro token. Os seis casos de múltiplos trechos tiveram liberação antecipada. Não houve agrupamento de trabalho pendente na amostra real isolada; essa operação foi validada por testes controlados. 192 testes direcionados passaram no ambiente de referência. O aquecimento medido foi 6,359 s.

## Próximos trabalhos independentes

1. Avaliador vocal calibrado com avaliações auditivas humanas, distinguindo preferência, identidade e integridade.
2. Benchmark real de modelos de reserva com independência de provedor e cota.
3. Comparação controlada das estratégias de sementes para aprovação vocal na primeira tentativa.

A V6 recuperou parte da antecipação de streaming, mas regrediu na confiabilidade e na mediana da entrada falada frente à V5. A aprovação arquitetural não elimina esses resultados. Os testes não autorizam afirmar latência de 2 s, entrega integral de 100% ou fallback validado em produção.

Créditos: Julian-shin (@gamekena508-afk), criador e mantenedor. Base original Open-LLM-VTuber (MIT).
