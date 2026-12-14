"""V04.1 cache contract: content equivalence, invalidation, scope and telemetry."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import importlib

import pytest

from celia.prompts import prompt_loader, module_selector
from celia.prompts.static_prompt_cache import StaticPromptCache


@pytest.fixture
def cache(monkeypatch):
    monkeypatch.setenv("CELIA_STATIC_PROMPT_CACHE", "1")
    c = StaticPromptCache(prompt_loader._read_file_content)
    monkeypatch.setattr(prompt_loader, "_static_cache", c)
    return c


def test_warm_file_reuse_and_invalidation(tmp_path, cache):
    file = tmp_path / "prompt.txt"
    file.write_text("first version", encoding="utf8")
    assert prompt_loader._load_file_content(str(file)) == "first version"
    assert prompt_loader._load_file_content(str(file)) == "first version"
    assert cache.metrics()["file_reads"] == 1
    assert cache.metrics()["hits"] == 1
    file.write_text("changed version with another length", encoding="utf8")
    assert prompt_loader._load_file_content(str(file)) == "changed version with another length"
    assert cache.metrics()["invalidations"] == 1
    assert cache.metrics()["file_reads"] == 2
    file.unlink()
    with pytest.raises(FileNotFoundError):
        prompt_loader._load_file_content(str(file))
    assert cache.metrics()["entries"] == 0


def test_disabled_path_uses_original_decoder(tmp_path, monkeypatch, cache):
    file = tmp_path / "prompt.txt"
    file.write_text("context", encoding="utf8")
    prompt_loader._load_file_content(str(file))
    monkeypatch.setenv("CELIA_STATIC_PROMPT_CACHE", "0")
    assert not prompt_loader.static_cache_enabled()
    assert prompt_loader._load_file_content(str(file)) == "context"
    assert cache.metrics()["file_reads"] == 1
    assert cache.metrics().get("hits", 0) == 0


def test_bounded_and_concurrent(tmp_path):
    cache = StaticPromptCache(prompt_loader._read_file_content, capacity=2)
    files = [tmp_path / (str(i) + ".txt") for i in range(3)]
    for i, f in enumerate(files):
        f.write_text(str(i), encoding="utf8")
    with ThreadPoolExecutor(max_workers=8) as workers:
        assert list(workers.map(cache.load, [str(files[0])] * 32)) == ["0"] * 32
    assert cache.metrics()["file_reads"] == 1
    assert cache.metrics()["hits"] == 31
    for f in files[1:]:
        cache.load(str(f))
    assert cache.metrics()["entries"] == 2
    assert cache.metrics()["evictions"] == 1


def test_real_module_preparation_and_inspector(cache, monkeypatch):
    obs_mod = importlib.import_module("celia.core.observability")
    recorder = obs_mod.ObservabilityRecorder()
    monkeypatch.setattr(obs_mod, "observability", recorder)
    import sys
    from types import SimpleNamespace
    # Simulate the src.celia launcher using a separate canonical recorder.
    canonical = obs_mod.ObservabilityRecorder()
    monkeypatch.setitem(sys.modules, "src.celia.observability_routes", SimpleNamespace(observability=canonical))
    recorder = canonical
    cfg = module_selector.get_runtime_module_config()
    # Exercise real dynamic selection for different speakers and topics.
    cases = [("Olá, bom dia!", "Owner"),
             ("Qual é a diferença entre latência e processamento?", "Owner"),
             ("Conta uma piada curtinha de programação.", "Visitante"),
             ("Olá, bom dia!", "Visitante")]
    def run(enabled):
        monkeypatch.setenv("CELIA_STATIC_PROMPT_CACHE", "1" if enabled else "0")
        with recorder.trace("cache_test"):
            return [module_selector.build_module_context(
                question, speaker, module_config=cfg) for question, speaker in cases]
    off = run(False)
    cold = run(True)
    warm = run(True)
    assert any(off), "Fixture must exercise actual file loads"
    assert off == cold == warm
    events = [e for e in recorder.snapshot() if e["node_id"] == "prompt.static_cache"]
    assert len(events) == 12
    for event in events:
        m = event["metadata"]
        assert m["cache_version"] == "V04.1"
        assert m["cache_prepare_ms"] >= 0
        assert "prompt" not in m and "path" not in m
    off_events, cold_events, warm_events = events[:4], events[4:8], events[8:]
    assert sum(e["metadata"]["cache_file_reads"] for e in off_events) > 0
    assert sum(e["metadata"]["cache_file_reads"] for e in cold_events) > 0
    assert sum(e["metadata"]["cache_file_reads"] for e in warm_events) == 0
    assert sum(e["metadata"]["cache_hits"] for e in warm_events) > 0
    assert all(not e["metadata"]["cache_enabled"] for e in off_events)
    assert all(e["metadata"]["cache_enabled"] for e in warm_events)
