from types import SimpleNamespace
import pytest
from celia.core.provider_cache_usage import read_cached_tokens
from celia.core.observability import ObservabilityRecorder

@pytest.mark.parametrize("data,expected",[
 ({"prompt_tokens":20,"prompt_tokens_details":{"cached_tokens":10}},10),
 ({"prompt_tokens":20,"cached_tokens":0},0),
 ({"prompt_tokens":20},None),
 ({"prompt_tokens":20,"cached_tokens":21},None),
 ({"prompt_tokens":20,"cached_tokens":True},None),
 ({"prompt_tokens":20,"cached_tokens":"10"},None),
 ({"prompt_tokens":20,"cached_tokens":1,"prompt_tokens_details":{"cached_tokens":2}},None),
 (SimpleNamespace(prompt_tokens=20,prompt_tokens_details=SimpleNamespace(cached_tokens=8)),8)
])
def test_provider_counter_explicit(data,expected):
    assert read_cached_tokens(data)==expected

def test_observer_never_accepts_text_as_token_counter():
    recorder=ObservabilityRecorder()
    with recorder.trace("test"):
        recorder.emit("llm_call_end","llm.runtime","ok",{"prompt_tokens":20,"cached_tokens":"not-a-count","completion_tokens":3})
    row=next(e for e in recorder.snapshot() if e["kind"]=="llm_call_end")
    assert row["metadata"]["prompt_tokens"]==20
    assert row["metadata"]["completion_tokens"]==3
    assert "cached_tokens" not in row["metadata"]
