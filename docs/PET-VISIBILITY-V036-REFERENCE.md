# Pet V03.6 — Ocultar e restaurar (14/12/2026)

O atalho global Ctrl + Shift + Espaço alterna a visibilidade do Pet nativo na sessão em andamento. A janela é ocultada, não encerrada. A restauração não solicita foco. O estado de ocultação manual permanece mesmo se o renderizador precisar se recuperar.

| Atalho | Função |
| --- | --- |
| Ctrl + Shift + Espaço | Ocultar / restaurar |
| Ctrl + Espaço | Interagir |
| Ctrl + Esc | Fechar |
| Ctrl + Alt | Ajustar legenda |

## Referência técnica

Trecho do controlador Electron privado, sem dependências ou configurações internas:

```js
petUserHidden = !petUserHidden;
disarmPetInteraction();
if (petUserHidden) {
  petWindow.hide();
  publishPetWindow("user-hidden");
} else if (petSurfaceReady && !petRecoveryActive) {
  showHealthyPetSurface("user-restored");
} else {
  publishPetWindow("user-restore-pending-renderer");
}
```

```mermaid
flowchart TD
 A[Atalho global] --> B{Pet oculto?}
 B -->|Não| C[Ocultar janela]
 B -->|Sim| D{Renderizador saudável?}
 D -->|Sim| E[Restaurar sem foco]
 D -->|Não| F[Aguardar recuperação do renderizador]
 F --> E
```

Não modifica o backend, a fila, a captura, os dispositivos ou a prioridade sonora existente. Ocultar não significa desconectar. O lançador Electron é exclusivo do desenvolvimento privado; esta página é documentação de referência e não disponibiliza uma nova instalação pública.

## Validação

O teste isolado do controlador de visibilidade e o teste de isolamento de mídia passaram. Na regressão Python, 21 passaram e dois falharam por divergências anteriores dos contratos de geometria. O Pet estava desligado durante a validação; a operação física do atalho, a continuidade sonora, a posição corporal e dez ciclos reais permanecem pendentes. Nenhum serviço ativo foi reiniciado. Não se trata de homologação integral.

Projeto criado e mantido por Julian-shin (@gamekena508-afk), com base MIT Open-LLM-VTuber.
