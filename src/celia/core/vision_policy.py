"""Vision is retired until a gateway candidate is independently homologated.

Do not silently reactivate a local VLM from inherited environment variables.
The legacy client interface remains fail-closed while its consumers are migrated.
"""
from __future__ import annotations
from dataclasses import dataclass

MODEL = ""
GEMMA_E2B_MODEL = "celia-gemma4-e2b"
DEFAULT_URL = ""
DEFAULT_TIMEOUT = 7.5
UNAVAILABLE_MESSAGE = "A visão está indisponível até a homologação do novo modelo."

class VisionUnavailable(RuntimeError):
    def __init__(self, code: str, *, status: int | None = None):
        super().__init__(UNAVAILABLE_MESSAGE)
        self.code, self.status = code, status

    def as_dict(self) -> dict:
        return {"ok": False, "backend": "disabled", "description": None,
                "error": {"code": self.code, "message": UNAVAILABLE_MESSAGE,
                          "status": self.status, "retryable": False}}

@dataclass(frozen=True)
class VisionPolicy:
    backend: str
    url: str
    model: str
    timeout: float
    enabled: bool

    def require_local(self) -> None:
        raise VisionUnavailable("retired_backend")

def vision_policy() -> VisionPolicy:
    return VisionPolicy("disabled", "", "", DEFAULT_TIMEOUT, False)
