# Streaming por frases — arquitetura de referência (09/12/2026)

Esta página descreve uma implementação na V02 de referência. O código desse pipeline não está incorporado ao pacote público: alguns módulos e contratos de execução são diferentes. Não é uma promessa de desempenho do pacote público.

## Fluxo

```mermaid
flowchart LR
    A[LLM em streaming] --> B[Fila de frases]
    B --> C[TTS]
    C --> D[Fila de áudio]
    D --> E[Player único]
    E --> F[Confirmação por speech_id]
```

Cada frase completa entra no TTS sem aguardar o texto inteiro. A síntese alimenta a reprodução ordenada, que não precisa esperar a conclusão do stream textual. A próxima interação pode iniciar a cognição após a anterior concluir a geração textual, mesmo que ainda exista áudio em reprodução. Uma barreira de apresentação impede que o próximo turno interrompa a fila de voz do anterior. O consumidor cognitivo permanece único, com até dois turnos vivos na implementação de referência.

O estado de geração é separado do estado de reprodução. Cada turno possui um ciclo de vida supervisionado; a memória preparada é reconciliada usando segmentos com confirmação de reprodução. O cancelamento explícito e as mudanças incompatíveis de sessão invalidam a mídia pendente. Não há mudança do modelo de reconhecimento, do modelo de conversa nem da identidade vocal nesta etapa.

## Benchmark integrado controlado

Teste com consumidor conversacional, gerenciador de síntese e confirmação de reprodução reais do código, mas com modelos, tempos de síntese e player simulados. Os números são segundos medidos em ambiente de teste, do ingresso até a primeira reprodução simulada. A carga foi acelerada e inspirada em ocorrências de congestionamento, não é um replay literal de uma sessão física.

| Cenário | Serial (s) | Streaming (s) | Redução |
|---|---:|---:|---:|
| Rápido 1 | 0,200 | 0,223 | -11,5% |
| Rápido 2 | 0,510 | 0,502 | 1,6% |
| Lento 1 | 6,017 | 3,465 | 42,4% |
| Lento 2 | 4,711 | 2,926 | 37,9% |

Na referência, 120 testes Python direcionados e dois testes JavaScript foram aprovados. Três testes de perfis operacionais da suíte ampliada falharam também com o pipeline desativado. A revisão isolada do conjunto de mudanças destinado ao commit passou em 55 testes. Esses resultados não significam que todos os testes do projeto estejam aprovados.

A validação de latência com serviços e dispositivos reais permanece pendente. Não extrapolar os ganhos do benchmark controlado para produção. A síntese vocal, a reprodução exclusiva e a carga acumulada ainda podem impor espera.

## Evolução V4–V6 (10/12/2026)

Veja a [arquitetura V6 e os benchmarks comparativos](CONVERSATION-V6-REFERENCE.md). O escopo público continua documental.
