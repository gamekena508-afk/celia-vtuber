# Fallback de conversação V6 — corrida pela primeira frase

Referência experimental de 10/12/2026. Criador e mantenedor: Julian-shin (@gamekena508-afk). Agradecimentos ao projeto Open-LLM-VTuber (MIT).

## Arquitetura

```mermaid
flowchart TD
  A[Turno e contexto imutável] --> B[Iniciar titular]
  B --> C{Primeira frase válida em 800 ms?}
  C -->|Sim| E[Selecionar vencedor]
  C -->|Não| D[Acionar uma reserva elegível]
  D --> E
  E --> F[Cancelar streams perdedores]
  E --> G[Continuar stream vencedor]
  G --> H[Pipeline de fala existente]
```

O experimento trabalha com uma lista autorizada, até dois streams concorrentes e bloqueios conservadores por grupo de cota. O primeiro texto com fronteira de frase válida vence, não o primeiro token. O buffer do vencedor é entregue ao pipeline existente; não se gera novamente a resposta. A implementação de referência usa uma heurística de pontuação e rejeita deltas de ferramentas na corrida de fala.

Trecho conceitual sanitizado do fluxo implementado (nomes de rotas e configuração privada omitidos):

```python
ready = await race(open_candidate, state, event=trace)
stream = winner_chunks(ready, state, trace)
async for chunk in stream:
    # Somente o vencedor alcança o consumidor existente.
    ...
```

## Evidência medida

| Experimento | Primeiro texto | Primeira frase | Resposta completa |
|---|---:|---:|---:|
| Corrida escalonada (800 ms) | 656 ms | 1219 ms | 2328 ms |
| Corrida simultânea | 391 ms | 813 ms | 2422 ms |

Dois ensaios reais isolados, com dois candidatos em cada; o titular venceu ambos. O concorrente foi cancelado localmente na seleção do vencedor. A vitória da reserva foi testada em simulação. 19 testes novos e 17 regressões direcionadas passaram. Uma bateria ampliada encontrou seis falhas em expectativas de configuração da fila legada; não se declara a suíte completa aprovada.

Replay simplificado de 20 pares anteriores: 38, 27 e 24 requisições estimadas com espera de 500, 800 e 1200 ms, respectivamente, contra 40 para dois candidatos simultâneos em todos os turnos. Estimativa, não medição de consumo ou custo.

## Limitações e distribuição

O fechamento local do stream não comprova cancelamento de processamento ou cobrança remota. A independência de cotas e retries internos do gateway não foi confirmada. A integração ponta a ponta com áudio, memória e ferramentas ainda não foi homologada. Nenhum serviço foi reiniciado ou ativado automaticamente. Esta página documenta a referência privada experimental: a distribuição pública não recebe os IDs, configurações, prompts, inventários ou registros privados nem o adaptador específico dessa instalação.
