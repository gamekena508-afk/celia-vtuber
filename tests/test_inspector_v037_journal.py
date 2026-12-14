import json
import pytest
from celia.core.observability import ObservabilityRecorder
from celia.core.observability_journal import ObservabilityJournal
from celia.core.latency_trace import LatencyTraceRecorder

def test_journal_exports_more_than_ring_and_redacts(tmp_path):
    journal=ObservabilityJournal(tmp_path)
    rec=ObservabilityRecorder(max_events=2,journal=journal)
    for i in range(7):
        rec.emit_ambient("fixture",metadata={"turn_id":"t","speech_id":str(i),"reason":"Bearer fake-sensitive-value","text":"private"})
    gen,through,losses=rec.archive_watermark()
    assert through==7 and losses==0 and len(rec.snapshot())==2
    assert journal.flush()
    result=json.loads("".join(journal.export_json(gen,through,True)))
    assert result["complete"] and result["written"]==7 and result["missing"]==0
    assert [e["sequence"] for e in result["events"]]==list(range(1,8))
    assert result["events"][0]["turn_id"]=="t"
    assert "fake-sensitive-value" not in str(result) and "private" not in str(result)
    rec.clear()
    rec.emit_ambient("next")
    assert journal.flush()
    gen2,through2,_=rec.archive_watermark()
    assert gen!=gen2
    assert json.loads("".join(journal.export_json(gen2,through2,True)))["written"]==1

def test_missing_is_reported_not_fabricated(tmp_path):
    journal=ObservabilityJournal(tmp_path)
    result=json.loads("".join(journal.export_json("a"*32,3,True)))
    assert result["missing"]==3 and not result["complete"]

def test_latency_events_mirror_actual_measurements(monkeypatch):
    import celia.core.observability as module
    rec=ObservabilityRecorder()
    monkeypatch.setattr(module,"observability",rec)
    monkeypatch.setenv("CELIA_INSPECTOR_TTFT_WARN_MS","100")
    latency=LatencyTraceRecorder()
    latency._inspector_event("t","llm_first_text_token",{"elapsed_ms":750,"model":"fixture","endpoint":"private-endpoint","prompt":"private"})
    events=rec.snapshot()
    assert [e["kind"] for e in events]==["llm_first_text_token","LLM_SLOW_FIRST_TOKEN"]
    assert events[0]["duration_ms"]==750 and events[0]["turn_id"]=="t"
    assert "private" not in str(events)
