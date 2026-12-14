"""Conservative conversational routing; never grants permissions or writes memory."""
from __future__ import annotations

import os
import re
import unicodedata

def _plain(text):
    return "".join(c for c in unicodedata.normalize("NFKD", str(text or ""))
                   if not unicodedata.combining(c)).lower().strip()

def _utterance(text):
    return re.sub(r"^(?:celia|serie)[,:]\s*", "", _plain(text)).strip()

def enabled():
    return os.getenv("CELIA_LATENCY_FAST_PATH", "1").lower().strip() not in {"0","off","false","no"}

# Refuse fast paths when a turn also contains an actual separate action request.
# Do not mistake narrative descriptions such as "esqueceu de salvar" for commands.
_COMPOUND = re.compile(
    r"[;\n]|\b(?:e|depois|tambem|alem disso|em seguida|agora)\s+(?:por favor\s+)?(?:me\s+)?"
    r"(?:salva|salve|salvar|guarda|guarde|memoriza|memorize|apaga|apague|esquece|esqueca|"
    r"leia|ler|consulta|consulte|pesquisa|pesquise|busca|busque|abre|abra|fecha|feche|"
    r"gera|gere|desenha|desenhe|cria|crie|executa|execute|manda|mande|posta|poste|"
    r"liga|ligue|desliga|desligue|faz|faca|tira|tire|olha|olhe)\b"
)
_JOKE = re.compile(r"^(?:por favor[,\s]+)?(?:me\s+)?(?:faz|faca|conta|conte|inventa|invente|cria|crie)"
                   r"\s+(?:pra mim\s+|para mim\s+|me\s+)?(?:uma\s+)?piada\b[^.!?;]*[.!?]?$")
_RECENT = re.compile(r"\b(?:conversa|assunto|dialogo)\s+(?:que\s+)?(?:a gente|nos)\s+"
                     r"(?:acabou de|acabamos de|estava|estavamos|tava)\s+(?:ter|falar|conversar)\b")
_STOP = set("celia serie conversa assunto dialogo gente acabou acabamos estava estavamos tava ter falar conversar sobre com como uma um que qual voce lembra lembre recorda recorde conselho agora esse essa isso nosso nossa nos para dos das por mais muito muitos muitas mesmo mesma".split())

def spoken_joke(text):
    if not enabled():
        return False
    t = _utterance(text)
    return bool(len(t)<=400 and _JOKE.fullmatch(t) and not _COMPOUND.search(t)
                and not re.search(r"\b(?:em|com|numa|num)\s+(?:uma\s+)?(?:imagem|foto|ilustracao|video)\b",t))

def recent_recall_available(text, session_before, model_messages, speaker):
    """Only bypass persistent retrieval for a recent topic provably in this turn's history.
    Require a same-speaker user message, topic overlap, and the actual text in the model input.
    Ambiguous/older recall and multi-action requests keep the ordinary path.
    """
    if not enabled():
        return False
    t = _utterance(text)
    if not _RECENT.search(t) or not re.match(r"^(?:(?:tu|voce)\s+)?(?:lembra|lembre|recorda|recorde)\b",t):
        return False
    if len(t)>400 or _COMPOUND.search(t) or re.search(
        r"\b(?:memoria permanente|outra conversa|outro chat|ontem|semana passada|"
        r"salva|salve|guarda|guarde|memoriza|memorize|apaga|apague|esqueca)\b", t):
        return False
    def words(v):
        return {w for w in re.findall(r"[a-z0-9]+",_plain(v)) if len(w)>=4 and w not in _STOP}
    query = words(t)
    if len(query)<2 or not speaker:
        return False
    # Earlier messages only; the last message contains the current question.
    prior = [_plain(m.get("content")) for m in model_messages[:-1]
             if m.get("role")=="user" and isinstance(m.get("content"),str)]
    for row in reversed(session_before[-6:]):
        if row.get("role")!="user" or row.get("origin")!="CURRENT_SESSION_DIALOGUE":
            continue
        raw = str(row.get("content") or "")
        tag = re.match(r"^\[([^\]\n]+)\]\s*(.+)$",raw,re.S)
        if not tag or _plain(tag.group(1))!=_plain(speaker):
            continue
        body = _plain(tag.group(2))
        topic_words = words(body)
        overlap = {q for q in query if any(q == w or (min(len(q),len(w)) >= 5 and abs(len(q)-len(w)) <= 2 and (q.startswith(w) or w.startswith(q))) for w in topic_words)}
        if len(overlap)<2:
            continue
        if any(body in msg for msg in prior):
            return True
    return False
