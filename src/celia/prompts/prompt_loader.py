import os
import sys
import time
from collections import Counter
from contextvars import ContextVar
from functools import wraps

from .static_prompt_cache import StaticPromptCache
import chardet
from loguru import logger

current_dir = os.path.dirname(os.path.abspath(__file__))

PROMPT_DIR = current_dir
PERSONA_PROMPT_DIR = os.path.join(PROMPT_DIR, "persona")
UTIL_PROMPT_DIR = os.path.join(PROMPT_DIR, "utils")
MODULE_PROMPT_DIR = os.path.join(PROMPT_DIR, "modules")


def _read_file_content(file_path: str) -> str:
    """
    Load the content of a file with robust encoding handling.

    Args:
        file_path: Path to the file to load

    Returns:
        str: Content of the file

    Raises:
        FileNotFoundError: If the file doesn't exist
        UnicodeError: If the file cannot be decoded with any attempted encoding
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    # Try common encodings first
    encodings = ["utf-8", "utf-8-sig", "gbk", "gb2312", "ascii"]

    for encoding in encodings:
        try:
            with open(file_path, "r", encoding=encoding) as file:
                return file.read()
        except UnicodeDecodeError:
            continue

    # If all common encodings fail, try to detect encoding
    try:
        with open(file_path, "rb") as file:
            raw_data = file.read()
        detected = chardet.detect(raw_data)
        detected_encoding = detected["encoding"]

        if detected_encoding:
            try:
                return raw_data.decode(detected_encoding)
            except UnicodeDecodeError:
                pass
    except Exception as e:
        logger.error(f"Error detecting encoding for {file_path}: {e}")

    raise UnicodeError(f"Failed to decode {file_path} with any encoding")


# V04.1: only immutable file content is cached; selection still runs per turn.
_CACHE_VERSION = "V04.1"
_static_cache = StaticPromptCache(_read_file_content)
_module_stats = ContextVar("prompt_module_cache_stats", default=None)


def static_cache_enabled() -> bool:
    """Default on; set CELIA_STATIC_PROMPT_CACHE=0 for an isolated rollback."""
    return os.getenv("CELIA_STATIC_PROMPT_CACHE", "1").strip().lower() not in {
        "0", "false", "off", "no",
    }


def static_cache_metrics() -> dict:
    return {"version": _CACHE_VERSION, "enabled": static_cache_enabled(),
            **_static_cache.metrics()}


def _load_file_content(file_path: str) -> str:
    counters = _module_stats.get()
    if static_cache_enabled():
        return _static_cache.load(file_path, counters)
    if counters is not None:
        counters["file_reads"] += 1
    return _read_file_content(file_path)


def observe_module_context(func):
    """One structural event per module build, not per token or file.
    Timing excludes the event emission itself. No prompt content is recorded.
    """
    @wraps(func)
    def wrapped(*args, **kwargs):
        counters = Counter()
        token = _module_stats.set(counters)
        started = time.perf_counter_ns()
        status = "ok"
        try:
            return func(*args, **kwargs)
        except Exception:
            status = "error"
            raise
        finally:
            elapsed = (time.perf_counter_ns() - started) / 1_000_000
            _module_stats.reset(token)
            try:
                # The Windows launcher can load the app as src.celia while
                # prompt selection imports celia. Use the recorder actually
                # exposed by the running Inspector, not a duplicate singleton.
                recorder = None
                for name in ("src.celia.observability_routes", "celia.observability_routes"):
                    recorder = getattr(sys.modules.get(name), "observability", None)
                    if recorder is not None:
                        break
                if recorder is None:
                    from ..core.observability import observability as recorder
                metadata = {
                    "cache_version": _CACHE_VERSION,
                    "cache_enabled": static_cache_enabled(),
                    "cache_prepare_ms": elapsed,
                    "cache_entries": _static_cache.metrics()["entries"],
                    **{f"cache_{k}": counters[k] for k in (
                        "hits", "misses", "file_reads", "invalidations",
                        "unavailable", "evictions", "unstable",
                    )},
                }
                event = recorder.emit(
                    "prompt_cache", "prompt.static_cache", status, metadata,
                    duration_ms=int(elapsed),
                )
                # Outside a turn (e.g. diagnostic test), keep the event visible.
                if event is None and hasattr(recorder, "emit_ambient"):
                    recorder.emit_ambient(
                        "prompt.static_cache", status, metadata,
                        duration_ms=int(elapsed), kind="prompt_cache",
                    )
            except Exception:
                # Diagnostics must never interrupt conversation or alter output.
                pass
    return wrapped


def load_persona(persona_name: str) -> str:
    """Load the content of a specific persona prompt file."""
    persona_file_path = os.path.join(PERSONA_PROMPT_DIR, f"{persona_name}.txt")
    try:
        return _load_file_content(persona_file_path)
    except Exception as e:
        logger.error(f"Error loading persona {persona_name}: {e}")
        raise


def load_util(util_name: str) -> str:
    """Load the content of a specific utility prompt file."""
    util_file_path = os.path.join(UTIL_PROMPT_DIR, f"{util_name}.txt")
    try:
        return _load_file_content(util_file_path)
    except Exception as e:
        logger.error(f"Error loading util {util_name}: {e}")
        raise


def load_module(module_name: str) -> str:
    """Load the content of a specific module prompt file from prompts/modules/conversas/ or prompts/modules/tools/."""
    # Detectar se é um módulo de tools ou conversas
    is_tool = "tools" in module_name.lower()
    
    if is_tool:
        module_file_path = os.path.join(MODULE_PROMPT_DIR, "tools", f"{module_name}.txt")
    else:
        module_file_path = os.path.join(MODULE_PROMPT_DIR, "conversas", f"{module_name}.txt")
    
    try:
        content = _load_file_content(module_file_path)
        logger.debug(f"Loaded module: {module_name}")
        return content
    except Exception as e:
        logger.error(f"Error loading module {module_name}: {e}")
        return ""


def list_modules() -> list:
    """List all available module names in prompts/modules/conversas/ and prompts/modules/tools/."""
    modules = []
    
    # Listar módulos de conversas
    conversas_dir = os.path.join(MODULE_PROMPT_DIR, "conversas")
    if os.path.exists(conversas_dir):
        for f in os.listdir(conversas_dir):
            if f.endswith(".txt"):
                modules.append(f.replace(".txt", ""))
    
    # Listar módulos de tools
    tools_dir = os.path.join(MODULE_PROMPT_DIR, "tools")
    if os.path.exists(tools_dir):
        for f in os.listdir(tools_dir):
            if f.endswith(".txt"):
                modules.append(f.replace(".txt", ""))
    
    modules.sort()
    return modules
