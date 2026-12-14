"""Bounded static prompt file cache. Never cache conversation, answers or tools."""
from __future__ import annotations

import os
import threading
from collections import Counter, OrderedDict
from typing import Callable, Optional


class StaticPromptCache:
    """Reuse decoded text while its file identity and revision remain unchanged."""

    def __init__(self, loader: Callable[[str], str], capacity: int = 128):
        if capacity < 1:
            raise ValueError("capacity must be positive")
        self.loader = loader
        self.capacity = capacity
        self._entries = OrderedDict()
        self._counts = Counter()
        self._lock = threading.RLock()

    @staticmethod
    def _revision(path: str) -> tuple:
        s = os.stat(path)
        return (s.st_dev, s.st_ino, s.st_size, s.st_mtime_ns, s.st_ctime_ns)

    def load(self, path: str, counters: Optional[Counter] = None) -> str:
        key = os.path.normcase(os.path.abspath(os.fspath(path)))

        def count(event: str) -> None:
            self._counts[event] += 1
            if counters is not None:
                counters[event] += 1

        with self._lock:
            try:
                revision = self._revision(key)
            except OSError:
                if self._entries.pop(key, None) is not None:
                    count("invalidations")
                count("unavailable")
                count("misses")
                count("file_reads")
                return self.loader(path)

            old = self._entries.get(key)
            if old is not None and old[0] == revision:
                count("hits")
                self._entries.move_to_end(key)
                return old[1]

            count("misses")
            if old is not None:
                count("invalidations")
                self._entries.pop(key, None)
            count("file_reads")
            value = self.loader(path)
            # A concurrent file change must not make a stale result reusable.
            try:
                stable = self._revision(key) == revision
            except OSError:
                stable = False
            if stable:
                self._entries[key] = (revision, value)
                self._entries.move_to_end(key)
                while len(self._entries) > self.capacity:
                    self._entries.popitem(last=False)
                    count("evictions")
            else:
                count("unstable")
            return value

    def clear(self) -> None:
        with self._lock:
            self._entries.clear()

    def metrics(self) -> dict:
        with self._lock:
            return {**self._counts, "entries": len(self._entries)}
