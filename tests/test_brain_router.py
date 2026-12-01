import asyncio
import io
import json
from celia.core.brain_router import BrainRouter, BrainProvider

def parser(raw):
    try: return json.loads(raw)
    except ValueError: return None

def response(obj):
    return io.BytesIO(json.dumps({"choices":[{"message":{"content":json.dumps(obj)}}]}).encode())

def peers(router, monkeypatch):
    candidates=[BrainProvider(name,"http://127.0.0.1:20127/v1",f"fixture/{name}",None,2,vision=True) for name in ("first","second","third")]
    monkeypatch.setattr(router,"providers",lambda:candidates)
    monkeypatch.delenv("CELIA_BRAIN_PROVIDER_ORDER",raising=False)
    monkeypatch.setenv("CELIA_BRAIN_RACE_REMOTE","0")
    monkeypatch.setenv("CELIA_BRAIN_ADAPTIVE","0")
    return candidates

def test_registry_roles_separate_and_no_candidate_auto_promotion():
    router=BrainRouter()
    factual=router._ordered(vision=False,role="factual_brain")
    thought=router._ordered(vision=False,role="cognitive_loop")
    assert factual and thought
    assert all(p.roles==("factual_brain",) for p in factual)
    assert all(p.roles==("cognitive_loop",) for p in thought)
    assert not router._ordered(vision=True,role="vision")
    assert not router._ordered(vision=False,role="guardian")

def test_project_prompt_only_and_output_budget(monkeypatch):
    router=BrainRouter()
    captured={}
    def urlopen(req,timeout=None):
        captured.update(json.loads(req.data))
        return response({"ok":True})
    monkeypatch.setattr("urllib.request.urlopen",urlopen)
    result=asyncio.run(router.route("PROJECT_ONLY_PROMPT",parser,max_tokens=40,trace_role="factual_brain"))
    assert result and result.provider=="gemini_factual"
    assert captured["messages"]==[{"role":"user","content":"PROJECT_ONLY_PROMPT"}]
    assert captured["max_tokens"]==40

def test_default_uses_one_request_before_fallback(monkeypatch):
    router=BrainRouter(); peers(router,monkeypatch)
    seen=[]
    async def request(provider,**kwargs):
        seen.append(provider.name)
        return '{"ok":true}',10
    monkeypatch.setattr(router,"_request",request)
    result=asyncio.run(router.route("x",parser))
    assert result and result.provider=="first"
    assert seen==["first"]

def test_vision_sends_only_requested_frame(monkeypatch):
    router=BrainRouter(); peers(router,monkeypatch)
    captured={}
    def urlopen(req,timeout=None):
        captured.update(json.loads(req.data))
        return response({"summary":"editor"})
    monkeypatch.setattr("urllib.request.urlopen",urlopen)
    result=asyncio.run(router.route("vision prompt",parser,image="data:image/jpeg;base64,AA==",max_tokens=50))
    assert result and result.model=="fixture/first"
    assert captured["max_tokens"]==50
    assert captured["messages"][0]["content"]==[{"type":"text","text":"vision prompt"},{"type":"image_url","image_url":{"url":"data:image/jpeg;base64,AA=="}}]

def test_failed_provider_cooldown_and_fallback(monkeypatch):
    router=BrainRouter(); peers(router,monkeypatch)
    calls=[]
    def urlopen(req,timeout=None):
        model=json.loads(req.data)["model"]; calls.append(model)
        if model=="fixture/first":
            error=RuntimeError("missing"); error.code=404; raise error
        return response({"ok":True})
    monkeypatch.setattr("urllib.request.urlopen",urlopen)
    result=asyncio.run(router.route("x",parser))
    assert result and result.provider=="second"
    assert router.debug_snapshot()["providers"]["first"]["cooldown_ms"]>0
    assert calls==["fixture/first","fixture/second"]

def test_peer_race(monkeypatch):
    router=BrainRouter(); peers(router,monkeypatch)
    monkeypatch.setenv("CELIA_BRAIN_RACE_REMOTE","1")
    async def request(provider,**kwargs):
        await asyncio.sleep({"first":.12,"second":.08,"third":.02}[provider.name])
        return '{"ok":true}',20
    monkeypatch.setattr(router,"_request",request)
    assert asyncio.run(router.route("x",parser)).provider=="third"

def test_adaptive_latency(monkeypatch):
    router=BrainRouter(); peers(router,monkeypatch)
    monkeypatch.setenv("CELIA_BRAIN_ADAPTIVE","1")
    for name,ms in (("first",3000),("second",1200),("third",400)):
        router._state_for(name)["ema_latency_ms"]=ms
    async def request(provider,**kwargs):
        return '{"ok":true}',10
    monkeypatch.setattr(router,"_request",request)
    assert asyncio.run(router.route("x",parser)).provider=="third"

def test_monologue_requires_full_contract(monkeypatch):
    router=BrainRouter()
    async def request(provider,**kwargs):
        return '{"should_speak":true}',10
    monkeypatch.setattr(router,"_request",request)
    assert asyncio.run(router.route("x",parser,trace_role="cognitive_loop")) is None
