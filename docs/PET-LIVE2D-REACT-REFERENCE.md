# Live2D, Pet e React — atualização de 10/12/2026

Referência da instalação privada. O runtime público não recebe automaticamente o código privado nem os modelos.

## Visual
Interface Live2D e Pet compartilham saturação 129,2%, contraste 106%, gama 1,25 e nível de preto 18/255. A referência de cinco Shorts usa saturação 118%. Os vídeos existentes permanecem intactos. Reaplicação de cores e identidade acompanha a troca do modelo.

## Lip sync e áudio
Uma única superfície possui a reprodução. Observadores recebem somente o envelope visual de volume e eventos de início, fim e cancelamento, sem segundo áudio. O relógio do observador é aproximado. Validação visual com fala real pendente.

## Atalhos
Ctrl+M migrou do listener DOM ao mecanismo nativo do Pet, reutilizando o observador de Ctrl+Alt no Windows e IPC restrito. Ctrl+Espaço e Ctrl+Alt preservados. O botão da interface continua utilizando o estado compartilhado; Pet não captura microfone físico. Reabrir Electron para carregar a alteração. Teste físico do Ctrl+M ainda não confirmado.

## React e OBS
Configurações → Skin → Plataforma React → resolução. Padrão Full HD 1920×1080; opções 1280×720, 2560×1440, 720×1280, 1080×1920 e 1080×1080. Preferência persistente separada do Pet. A janela dedicada do Edge pode ser capturada no OBS como Célia React (msedge.exe); se minimizada, restaurar. A dimensão física Full HD foi confirmada. Não altera cenas ou resolução de saída do OBS.

## Validação
15 testes Python direcionados e cinco execuções JavaScript passaram; três falhas na rodada ampliada em ASR e geometria. Não foi estabelecida relação causal com a atualização. Testes reais de aparência, boca e Ctrl+M ainda pendentes.

## Comparação diagnóstica posterior (não implementada)
| Característica | Tempo real | Produção editada |
|---|---|---|
| Boca | Limite de abertura 0,62, envelope de volume e inclinação | Boca V4, abertura de referência ~0,95, energia, F1/F2, fricativas e vozeamento |
| Parâmetros diretamente controlados pelo lip sync | 1 | 7 (abertura, forma, largura, funil, retração, mandíbula e dentes) |
| Gestos | Movimento procedural de cabeça/corpo | Poses de mão selecionadas por cena nos projetos de vídeo recentes |
| Sincronização | Relógio da reprodução | Linha de tempo de edição |

A análise acústica previamente calculada tem potencial para ser aproveitada antes da reprodução ao vivo. Gestos devem ser adaptados a contexto e transições suaves, sem depender de cortes de edição. Esta comparação é inspeção de código e configuração, não benchmark visual nem implementação nova.
