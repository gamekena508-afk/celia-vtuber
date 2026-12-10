# Avaliador vocal acústico V03 — referência de 10/12/2026

A instalação privada experimental da Célia migrou da similaridade ECAPA para uma avaliação acústica personalizada. A voz oficial e o motor de síntese não foram substituídos. A distribuição pública documenta a arquitetura; não inclui os pesos treinados, corpus, referências de voz nem registros privados.

## Fluxo

OmniVoice → validação técnica → extrator de 66 características acústicas (CPU) → classificador linear regularizado → decisão.

Dois componentes no avaliador, sem encoder neural, servidor novo ou GPU adicional. O contrato diferencia o score acústico de similaridade biométrica; falhas não aprovam áudio. O ECAPA permanece disponível para outros perfis e experimentos, mas não como fallback automático do perfil experimental da Célia.

## Resultados observados

| Métrica | ECAPA histórico | V03 |
|---|---:|---:|
| Acurácia balanceada (replay) | 67,3% | 71,2% |
| Latência mediana (ambiente do worker V03) | — | 11,1 ms |
| P95 (ambiente do worker V03) | — | 22,1 ms |
| Bons aceitos | 9/26 | 11/26 |
| Ruins aceitos | 0/4 | 0/4 |

O replay reutilizou uma partição conhecida de um corpus de 201 áudios avaliados por humanos: 26 positivos, 4 negativos e 7 intermediários. AUC observada: 82,7%. A meta de acurácia balanceada superior a 90% ainda não foi atingida.

Após a migração, 28 testes direcionados passaram; quatro falas de smoke real foram entregues, duas na primeira tentativa, em onze tentativas totais. Mediana das quatro avaliações aprovadas: 6,9 ms. Não confundir entrega ou first-pass win rate com acurácia. A rota contextual alternativa foi adaptada, mas não validada com síntese real. Não houve nova avaliação humana independente nem confirmação auditiva.

## Preservação e limites

O legado exclusivo foi arquivado de forma reversível; os benchmarks anteriores e os componentes compartilhados foram preservados. O avaliador mede preferência acústica, não comprova identidade de locutor. A instalação privada está em uso experimental; o runtime público não recebe automaticamente este contrato nem os artefatos privados.
