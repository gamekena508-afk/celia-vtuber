# V04.1 — Static prompt cache / Cache local de prompts

The cache stores static prompt file content in memory. It checks file revisions, invalidates changed entries and retains at most 128 entries. Dynamic context, conversation history, tools and model inputs remain unchanged. `CELIA_STATIC_PROMPT_CACHE=0` disables reuse for diagnostics. This is **not** provider-side KV caching.

## Measured results / Resultados medidos

1,600 controlled module preparations, 800 per condition, with in-memory telemetry and without model inference or speech synthesis.

| Metric | Cache off | Warm cache |
|---|---:|---:|
| Median (seconds) | 0.00207605 | 0.0019418 |
| P95 (seconds) | 0.002745 | 0.002605 |
| File content reads | 800 | 0 |
| Cache hits | 0 | 800 |

Local median reduction: 6.47%. Contents identical in the controlled comparison. Six real text-input conversation tests on the internal installation completed after restart, with five confirmed cache hits. The Inspector's duplicate-recorder issue was corrected and tested in isolation; the corrected telemetry still requires activation in the running installation. No claim of end-to-end acceleration caused by the cache.

## Implementation

`src/celia/prompts/static_prompt_cache.py`, `prompt_loader.py`, `module_selector.py`, `src/celia/core/observability.py`. Tests: `tests/test_static_prompt_cache_v041.py` (four passed on the public checkout).

## Resumo em português

Reutiliza arquivos estáticos de prompt em RAM, sem alterar o contexto dinâmico. A redução de 6,47% refere-se somente à preparação local de módulos. O cache remoto não faz parte desta versão.
