from pathlib import Path

import pytest

from celia.core.conversation_fast_path import spoken_joke, recent_recall_available
from celia.agent import bridge_client
from celia.agent.agents.basic_memory_agent import BasicMemoryAgent

JOKE = "Célia, faz uma piada curtinha sobre um programador que esqueceu de salvar o código."
RECALL = "Célia, lembra da conversa que a gente acabou de ter sobre começar muitos projetos? Qual conselho você me daria?"
PRIOR = "Célia, o que tu acha de alguém que começa dez projetos ao mesmo tempo?"
SESSION = [{"role":"user","origin":"CURRENT_SESSION_DIALOGUE","content":"[Criador] "+PRIOR},
           {"role":"assistant","origin":"CURRENT_SESSION_DIALOGUE","content":"Começar todos ao mesmo tempo pode dispersar o foco."}]
MESSAGES = [{"role":"user","content":PRIOR},{"role":"assistant","content":SESSION[1]["content"]},
            {"role":"user","content":RECALL}]

@pytest.fixture(autouse=True)
def setup(monkeypatch, tmp_path):
    monkeypatch.setenv("CELIA_LATENCY_FAST_PATH","1")
    monkeypatch.setattr(bridge_client, "_MODOS_DIR",tmp_path)

def test_observed_joke_does_not_route_to_image_or_memory():
    assert spoken_joke(JOKE)
    assert bridge_client.needs_tool(JOKE) is None
    assert BasicMemoryAgent.__new__(BasicMemoryAgent)._detect_intents(JOKE) == set()

@pytest.mark.parametrize("text", [
    "Célia, faz uma piada e salva na memória.",
    "Faz uma piada; pesquisa o assunto.",
    "Faz uma piada em uma imagem.",
    "Faz uma piada. Desenha uma imagem.",
    "Cria uma imagem de um programador.",
    "Lê a memória teste_mcp.",
    "Esquece a memória antiga.",
])
def test_explicit_or_ambiguous_actions_not_bypassed(text):
    assert not spoken_joke(text)

def test_current_conversation_already_in_payload():
    assert recent_recall_available(RECALL, SESSION, MESSAGES, "Criador")

def test_no_speaker_mix_or_missing_context():
    assert not recent_recall_available(RECALL, SESSION, MESSAGES, "Visitante")
    assert not recent_recall_available(RECALL, SESSION, MESSAGES[-1:], "Criador")
    assert not recent_recall_available(RECALL, [], MESSAGES, "Criador")
    assert not recent_recall_available(RECALL, [{**SESSION[0],"origin":"RECALLED_HISTORY"}], MESSAGES, "Criador")
    assert not recent_recall_available(RECALL.replace("começar muitos projetos","comprar um carro"),SESSION,MESSAGES,"Criador")

def test_old_recall_and_memory_commands_keep_normal_path():
    for text in ("Lembra da nossa conversa de ontem sobre projetos?",
                 "Lê a memória projetos",
                 RECALL+" E salva na memória.",
                 RECALL+"; apaga a memória antiga."):
        assert not recent_recall_available(text, SESSION, MESSAGES, "Criador")

def test_rollback(monkeypatch):
    monkeypatch.setenv("CELIA_LATENCY_FAST_PATH","0")
    assert not spoken_joke(JOKE)
    assert not recent_recall_available(RECALL,SESSION,MESSAGES,"Criador")

def test_game_mode_preserved(tmp_path):
    (tmp_path/"minecraft").touch()
    assert bridge_client.needs_tool(JOKE) == "minecraft"
