"""Structural timing for the real voice route, never includes text, reference or WAV."""
from __future__ import annotations

from contextlib import contextmanager
import math
import sys
import time

def _recorder():
    # Resolve the Inspector singleton exposed by the active backend.
    for name in ("src.celia.observability_routes", "celia.observability_routes"):
        recorder = getattr(sys.modules.get(name), "observability", None)
        if recorder is not None:
            return recorder
    from ..core.observability import observability
    return observability

def emit_phase(run_id, stage, elapsed_ms, status="ok", **extra):
    try:
        recorder = _recorder()
        data = {"voice_run_id":run_id, "tts_stage":stage, "elapsed_ms":round(elapsed_ms,3), **extra}
        kind = ("OMNIVOICE_INFERENCE_SLOW" if stage == "worker_model_generate" and elapsed_ms > 3000 else
                "OMNIVOICE_REPEATED_ATTEMPTS" if stage == "worker_attempts_total" else "voice_timing")
        if kind == "OMNIVOICE_INFERENCE_SLOW" and status == "ok":
            status = "warn"
        if recorder.emit(kind, "service.omnivoice", status, data,
                         duration_ms=round(elapsed_ms)) is None and hasattr(recorder,"emit_ambient"):
            recorder.emit_ambient("service.omnivoice",status,data,
                                  duration_ms=round(elapsed_ms),kind=kind)
    except Exception:
        # Instrumentation cannot break speech.
        pass

def report_worker_ready(health):
    run = health.get("startup_id")
    if not isinstance(run,str) or health.get("ready") is not True:
        return
    timing = health.get("startup_timing_ms") or {}
    meta = {"worker_state":health.get("worker_state"), "worker_startup_id":run,
            "lifecycle_version":health.get("lifecycle_version"),
            "worker_load_count":health.get("load_count"),"warmup_attempts":health.get("warmup_attempts")}
    for key,stage in (("load_ms","worker_startup_load"),("warm_ms","worker_startup_warm"),("total_ms","worker_startup_total")):
        if numeric(timing.get(key)):
            emit_phase(run,stage,timing[key],**meta)


@contextmanager
def phase(run_id, stage):
    started = time.perf_counter()
    status = "ok"
    try:
        yield
    except BaseException:
        status = "error"
        raise
    finally:
        emit_phase(run_id, stage, (time.perf_counter()-started)*1000, status)

def numeric(value):
    return isinstance(value,(int,float)) and not isinstance(value,bool) and math.isfinite(value) and value>=0

def central_round(run_id, result, elapsed_ms, round_index):
    """Use existing reported timings; do not invent zeros for missing measurements."""
    try:
        if not isinstance(result,dict):
            return
        attempts = result.get("attempts")
        extra = {"voice_round":round_index}
        if isinstance(attempts,int) and not isinstance(attempts,bool) and attempts>=0:
            extra["attempts"] = attempts
        emit_phase(run_id,"central_round",elapsed_ms,
                   "ok" if result.get("status")=="APPROVED" else "warn",**extra)
        timing = result.get("timing_v042")
        if isinstance(timing,dict):
            if numeric(timing.get("worker_load_count")):
                extra["worker_load_count"] = timing["worker_load_count"]
            if numeric(timing.get("conditioning_ms")) and isinstance(timing.get("conditioning_hit"),bool):
                emit_phase(run_id,"worker_conditioning_cache",timing["conditioning_ms"], conditioning_hit=timing["conditioning_hit"],**extra)
            for key,stage in (("worker_queue_ms","worker_queue"),
                              ("worker_prepare_ms","worker_prepare"),
                              ("worker_total_ms","worker_total"),
                              ("wav_write_ms","worker_wav_write"),
                              ("policy_prepare_ms","seed_policy_prepare")):
                if numeric(timing.get(key)):
                    emit_phase(run_id,stage,timing[key],**extra)
        evaluated = [a for a in (result.get("evaluations") or []) if isinstance(a,dict)]
        total_generate = sum(a["generation_ms"] for a in evaluated if numeric(a.get("generation_ms")))
        if len(evaluated) > 1:
            emit_phase(run_id,"worker_attempts_total",total_generate,"warn",**extra)
        for attempt in evaluated:
            if not isinstance(attempt,dict):continue
            n=attempt.get("attempt")
            meta={"voice_round":round_index}
            if isinstance(n,int) and not isinstance(n,bool) and n>0:meta["attempt"]=n
            if isinstance(attempt.get("approved"),bool):meta["voice_attempt_approved"]=attempt["approved"]
            if type(attempt.get("seed")) is int:meta["voice_seed"]=attempt["seed"]
            if attempt.get("role") in {"explore_guided","top1","top2","calibrating","v044_evidence","receita-shorts"}:meta["seed_role"]=attempt["role"]
            if attempt.get("reason") in {"approved","below_similarity","below_acoustic_quality","invalid_wav"}:
                meta["voice_attempt_reason"]=attempt["reason"]
            for field,stage in (("generation_ms","worker_model_generate"),
                                ("biometric_ms","worker_acoustic_gate"),
                                ("waveform_prepare_ms","worker_waveform_prepare"),
                                ("policy_record_ms","worker_seed_record")):
                if numeric(attempt.get(field)):
                    emit_phase(run_id,stage,attempt[field],**meta)
    except Exception:
        pass
