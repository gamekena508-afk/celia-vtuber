import importlib
from types import SimpleNamespace
import sys

import pytest

from celia.tts import voice_timing

@pytest.fixture
def recorder(monkeypatch):
    mod=importlib.import_module("celia.core.observability")
    value=mod.ObservabilityRecorder()
    monkeypatch.setitem(sys.modules,"src.celia.observability_routes",SimpleNamespace(observability=value))
    return value

def test_reported_worker_timings_and_retry_status(recorder):
    result={"status":"APPROVED","attempts":2,"text":"PRIVATE","path":"PRIVATE",
            "timing_v042":{"worker_queue_ms":45.2,"worker_prepare_ms":12,
                           "worker_total_ms":3210,"wav_write_ms":6,"policy_prepare_ms":25},
            "evaluations":[{"attempt":1,"approved":False,"generation_ms":1200,"biometric_ms":100},
                           {"attempt":2,"approved":True,"generation_ms":1400,"biometric_ms":120,
                            "waveform_prepare_ms":3,"policy_record_ms":7}]}
    with recorder.trace("test"):
        voice_timing.central_round("run-v042",result,3300,1)
    events=[e for e in recorder.snapshot() if e["kind"]=="voice_timing"]
    stages=[e["metadata"]["tts_stage"] for e in events]
    assert stages.count("worker_model_generate")==2
    assert stages.count("worker_acoustic_gate")==2
    assert "worker_queue" in stages and "worker_wav_write" in stages
    assert all(e["metadata"]["voice_run_id"]=="run-v042" for e in events)
    assert "PRIVATE" not in str(events)
    assert [e["metadata"]["voice_attempt_approved"] for e in events if e["metadata"]["tts_stage"]=="worker_model_generate"]==[False,True]

def test_missing_timing_is_not_fake_zero(recorder):
    with recorder.trace("test"):
        voice_timing.central_round("r",{"status":"NO_APPROVED_AUDIO","attempts":4},500,2)
    events=[e for e in recorder.snapshot() if e["kind"]=="voice_timing"]
    assert len(events)==1 and events[0]["status"]=="warn"
    assert events[0]["metadata"]["tts_stage"]=="central_round"
    assert events[0]["metadata"]["attempts"]==4

def test_phase_preserves_errors(recorder):
    with recorder.trace("test"):
        with pytest.raises(RuntimeError):
            with voice_timing.phase("r","client_wav_read"):
                raise RuntimeError("private error")
    e=[e for e in recorder.snapshot() if e["kind"]=="voice_timing"][0]
    assert e["status"]=="error" and e["metadata"]["elapsed_ms"]>=0
    assert "private error" not in str(e)
