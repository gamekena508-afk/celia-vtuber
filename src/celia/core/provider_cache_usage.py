"""Accept explicit provider cache counters only; unavailable is not zero."""
from collections.abc import Mapping

def field(obj, key):
    return obj.get(key) if isinstance(obj, Mapping) else getattr(obj,key,None)

def read_cached_tokens(usage):
    total = field(usage,"prompt_tokens")
    if type(total) is not int or total < 0:
        return None
    nested=field(field(usage,"prompt_tokens_details"),"cached_tokens")
    direct=field(usage,"cached_tokens")
    values=[v for v in (nested,direct) if v is not None]
    if not values or any(type(v) is not int or v<0 or v>total for v in values):
        return None
    if any(v!=values[0] for v in values):
        return None
    return values[0]
