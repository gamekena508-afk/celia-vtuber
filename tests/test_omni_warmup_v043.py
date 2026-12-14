from types import SimpleNamespace
from celia.tts.omnivoice_tts import TTSEngine
from celia.tts import voice_timing

def engine(monkeypatch, health):
    e=TTSEngine.__new__(TTSEngine)
    calls=[]
    e._validate_production_assets=lambda:calls.append("validate")
    e._uses_central=lambda:True
    e._central_client=lambda:SimpleNamespace(ensure_central=lambda:calls.append("central"),
                                           ensure_omni_ready=lambda:health)
    e.generate_audio=lambda *a,**kw:calls.append("synthesize")
    monkeypatch.setattr(voice_timing,"report_worker_ready",lambda h:calls.append("report"))
    monkeypatch.delenv("CELIA_VOICE_POLICY",raising=False)
    return e,calls

def test_new_ready_worker_no_duplicate_silent_synthesis(monkeypatch):
    e,calls=engine(monkeypatch,{"ready":True,"lifecycle_version":"V04.3"})
    e.warmup()
    assert calls==["validate","central","report"]

def test_legacy_worker_keeps_approved_warmup(monkeypatch):
    e,calls=engine(monkeypatch,None)
    e.warmup()
    assert calls==["validate","central"]

def test_public_route_does_not_change_with_private_policy_flag(monkeypatch):
    e,calls=engine(monkeypatch,{"ready":True,"lifecycle_version":"V04.3"})
    monkeypatch.setenv("CELIA_VOICE_POLICY","celia-v4.1")
    e.warmup()
    assert calls==["validate","central","report"]
