# Célia

Uma VTuber de IA com conversa, voz e avatar Live2D, que roda no seu computador.
Baseada no [Open-LLM-VTuber](https://github.com/Open-LLM-VTuber/Open-LLM-VTuber) (MIT), com um núcleo de comportamento próprio, modo Pet de desktop, ferramentas por MCP e uma interface em português.

> **Estado do projeto:** em desenvolvimento ativo. Parte dos recursos originais (integrações de jogos e bots) **não** está neste repositório. Veja [Limitações conhecidas](#limitações-conhecidas).
>
> **Cliente de voz V3:** [Contrato público de geração com gate de biometria e seeds adaptativas](docs/CONTRATO-VOZ-V3-PUBLICO.md) (testes locais aprovados; requer Central IA privada executando a versão atualizada). O projeto público não inclui datasets, seedmap nem checkpoint de voz privados.

## Modo Pet POV V02 e visibilidade no OBS — 17/12/2026

- [Referência técnica POV V02](docs/PET-POV-V02-REFERENCE.md) · [Site (Pet)](https://gamekena508-afk.github.io/celia-vtuber/?lang=pt-BR#pet).
- Na referência privada, uma única captura GPU com ring buffer de 4 slots (WGC + Electron 45+ `sharedTexture`) alimenta a prévia binária (`/stream`) na aba `POV` e uma camada dedicada atrás do avatar na mesma `BaseWindow` do Pet (`send_p95_ms` de `1,00–2,14 ms` e `ack_p95_ms` de `8,97–11,23 ms`), com `Ctrl + Shift + Espaço` via `HWND_BOTTOM` no Windows para manter a captura ativa no OBS.
- O lançador Electron nativo, o binário WGC e a integração específica de jogo permanecem exclusivos do repositório privado e não fazem parte da distribuição pública.

## Latência e diagnóstico V04.4 — 14/12/2026

- [Documentação V04.1–V04.4 em cinco idiomas](docs/LATENCY-V044-REFERENCE.md) · [Site](https://gamekena508-afk.github.io/celia-vtuber/).
- Cache local, roteamento conservador, telemetria persistente e descoberta MCP única. Aquecimento residente com Central IA compatível; o cliente público preserva seu contrato de validação de voz.
- Seletor de sementes e cache de condicionamento experimentais na Central IA: desligados por padrão até homologação acústica. A meta de 3 s e o cache remoto não estão comprovados.

## Atualização técnica — 01/12/2026

- [Arquitetura atual e descobertas](https://gamekena508-afk.github.io/celia-vtuber/#atualizacao-20261201): Entrada → Workflow → Saída; arbitragem, contexto, fila de modelos, ferramentas autorizadas, fala e apresentação desacopladas.
- V3: cliente OmniVoice de 10 passos, seeds adaptativas e verificação obrigatória; o cliente recusa resultado inferior ao corte atual de 0,62. Edge TTS permanece opção pública.
- V4 vocal: seleção contextual de especialistas e revisão auditiva em pesquisa, sem ativação oficial. Replay de 20 casos não demonstrou ganho sobre V3; não houve síntese nova.
- Na V02 de referência, 44 testes focados de resiliência de áudio passaram; OBS e sincronização física ainda não validados.
- Corrigida a colisão de assets: prioridade do frontend e fallback de mídia em web/assets, com revalidação de cache.
- Integrações privadas, motor de emoções por frase, modelos e dados vocais privados não fazem parte desta atualização pública.

- Reconciliação cognitiva V02: registro de modelos por função, remoção dos defaults obsoletos, monólogo reservado à gravação/live na referência e visão anterior aposentada.
- Parakeet V3 ONNX INT8: 12/12 áudios PT; WER 5,10% versus 15,92% do motor anterior, medianas 428/260 ms. Validação de referência, não instalação automática no pacote público.
- Triagem cognitiva: 9/17 respostas válidas; nenhum novo candidato homologado. 112 testes direcionados aprovados na referência. A sincronização pública é parcial e preserva sua configuração genérica; recarga oficial e validação física permanecem pendentes.

## Conversação V6 — 10/12/2026

- [Arquitetura de referência e benchmark V6](docs/CONVERSATION-V6-REFERENCE.md): streaming seletivo, agrupamento FIFO e resultados reais em ambiente isolado. O pipeline ainda não foi portado para o runtime público.

## Streaming por frases - 09/12/2026

- [Arquitetura de referencia e benchmark controlado](docs/STREAMING-PIPELINE-REFERENCE.md): sobreposicao de geracao textual, sintese e reproducao; resultados medidos em teste com modelos e player simulados. O pipeline de referencia ainda nao foi incorporado ao pacote publico.

## Isolamento de áudio

O Pet e as saídas visuais não devem abrir microfone físico. O ASR usa uma origem autorizada por vez; animações reutilizam o RMS existente. O aplicativo não altera o áudio global do sistema. Consulte o [contrato de isolamento de áudio](docs/CONTRATO-ISOLAMENTO-AUDIO.md) e os [testes de regressão](docs/TESTES.md). A integração Discord e a proteção nativa Electron não são distribuídas neste pacote.

## Voz e compatibilidade com o backend

O cliente de voz público utiliza o contrato **OmniVoice V2 / 10 passos / seeds adaptativas / gate biométrico**. A geração e a aprovação ocorrem no serviço local conectado; este repositório **não distribui motor de síntese, dados biométricos, referências, seedmaps ou modelos privados**.

A referência de voz pode ser configurada pela variável `CELIA_VOICE_REFERENCE_WAV`; o caminho legado do XTTS foi removido do perfil sincronizado. O cliente deve reproduzir apenas um WAV aprovado: respostas sem áudio aprovado não autorizam publicação ou fallback vocal sem validação.

**Documentação pública:** [contrato de voz e estados de aprovação](docs/CONTRATO-VOZ-V3-PUBLICO.md). Este README descreve a integração do cliente, não a operação interna do motor privado.

## Como é

| Escolha do corpo | Interface com o avatar |
|---|---|
| ![Escolha do corpo](docs/img/01-escolha-do-corpo.png) | ![Interface](docs/img/02-interface-live2d.png) |

| Modo Pet (só o personagem) | Sobre e créditos |
|---|---|
| ![Modo Pet](docs/img/04-modo-pet.png) | ![Sobre](docs/img/03-sobre-e-creditos.png) |

## Recursos

- Conversa por texto e voz, com histórico e persona configurável.
- Avatar **Live2D** com expressões ligadas às emoções da conversa e modo **Pet** (o personagem sozinho na área de trabalho). A janela Electron nativa da referência privada oferece proporções adaptáveis e resoluções fixas; o Full HD físico foi verificado no Windows. O launcher nativo não integra esta distribuição; veja a documentação do site.
- Ferramentas por **MCP** (busca, memória, enquetes, entre outras), ligadas por lista no `conf.yaml`.
- Fila de modelos com reserva por provedor e controle de cota (`config/model_chains.yaml`).
- Qualquer LLM com API compatível com a da OpenAI (Ollama, vLLM, LM Studio, provedores na nuvem).

## Começando

Requisitos: Python 3.10 a 3.12, e um servidor de LLM compatível com a API da OpenAI (por exemplo o [Ollama](https://ollama.com/)).

```powershell
git clone https://github.com/gamekena508-afk/celia-vtuber.git
cd celia-vtuber
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
copy conf.example.yaml conf.yaml
```

Edite o `conf.yaml` (modelo de LLM, voz) e suba:

```powershell
.venv\Scripts\python.exe run_server.py
```

Abra `http://127.0.0.1:12393/` e escolha **2D**.

Para só conferir a configuração, sem subir nada: `.venv\Scripts\python.exe launcher_config.py --check`.

## Configuração

Tudo fica no `conf.yaml` (copie de `conf.example.yaml`; ele **não** é versionado).

| O quê | Onde no arquivo | Observação |
|---|---|---|
| Persona | `character_config.persona_prompt` | O exemplo é genérico. Troque pelo texto da sua personagem. |
| Pessoas conhecidas | `character_config.known_people` | Lista de `name` e `notes`. Vazia por padrão. |
| LLM | `agent_config.llm_configs.openai_compatible_llm` | `base_url`, `model`, `llm_api_key`. |
| Voz (TTS) | `tts_config.tts_model` | `edge_tts` por padrão. Há opções locais (veja abaixo). |
| Reconhecimento de fala | `asr_config` | Qualquer servidor compatível com a API de transcrição da OpenAI. |
| Ferramentas MCP | `agent_settings.basic_memory_agent.mcp_enabled_servers` | Ative só as que você quer. |
| Modelo Live2D | `character_config.live2d_model_name` | Nome em `model_dict.json`. |

## Modelos Live2D

Este repositório inclui apenas o **Hiyori**, amostra oficial da Live2D Inc., sujeita ao *Free Material License Agreement* (veja `web/live2d-models/hiyori/NOTICE.txt`). Para usar o seu modelo, coloque a pasta em `web/live2d-models/` e acrescente uma entrada em `model_dict.json`.

**Respeite a licença de cada modelo.** Não publique modelos de terceiros sem permissão.

## Estrutura

```
src/celia/        núcleo: conversa, persona, voz, ferramentas, rotas
frontend/         interface web e scripts de apresentação (Live2D, Pet)
mcp/              servidores MCP
config/           filas de modelos, registro de bots
web/              modelos Live2D, fundos e avatares
tests/            testes automatizados (ver docs/TESTES.md)
```

## Testes

```powershell
.venv\Scripts\python.exe -m pytest -q
```

Veja [docs/TESTES.md](docs/TESTES.md) para o que foi retirado e por quê.

## Limitações conhecidas

- As integrações de jogos (Minecraft) e os bots (Discord, Twitch) **não** fazem parte deste repositório.
- A opção **3D** da tela inicial exige um modelo VRM seu; nenhum é distribuído aqui.
- O Hiyori não tem expressões faciais mapeadas, então a emoção aparece só no painel.
- Alguns recursos opcionais registram 404 no console do navegador por arquivos que não foram publicados.

## Créditos

- **Criação e manutenção da Célia:** [Julian-shin (@gamekena508-afk)](https://github.com/gamekena508-afk).

- [Open-LLM-VTuber](https://github.com/Open-LLM-VTuber/Open-LLM-VTuber), de Yi-Ting Chiu e colaboradores (licença MIT): base de servidor, cliente e arquitetura.
- Modelo **Hiyori** e o runtime Cubism: Live2D Inc.
- Licenças de bibliotecas de terceiros em `requirements.txt` e `uv.lock`.

## Licença

MIT. Veja [LICENSE](LICENSE): mantém o aviso original do Open-LLM-VTuber e acrescenta o desta versão.

## Arquitetura de referência — gravação e latência (01/12/2026)

A referência privada de gravação usa GPT-6 Luna Low (0,20) e Minimal (0,55) em corrida por latência, com uma única resposta vencedora, e visão Gemini 3.5 Flash Lite → Gemini 3.1 Flash Lite Preview. Os 111 testes direcionados e três corridas sintéticas estão descritos no [site de documentação](https://gamekena508-afk.github.io/celia-vtuber/#atualizacao-20261201). A integração específica de gravação não faz parte do pacote público; a distribuição mantém seu próprio fluxo e configuração portátil.
