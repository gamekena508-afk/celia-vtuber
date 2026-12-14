"""Bounded asynchronous disk journal for content-safe Inspector events."""
from __future__ import annotations

import json
import queue
import re
import threading
from pathlib import Path


class ObservabilityJournal:
    def __init__(self, directory: Path, max_pending: int = 8192):
        self.directory = Path(directory)
        self._queue = queue.Queue(maxsize=max_pending)
        self._thread = None
        self._start_lock = threading.Lock()

    def _ensure_worker(self):
        if self._thread is not None:
            return
        with self._start_lock:
            if self._thread is None:
                self._thread = threading.Thread(target=self._run, daemon=True, name="celia-inspector-journal")
                self._thread.start()

    def _path(self, stream_id):
        if not re.fullmatch(r"[a-f0-9]{32}", stream_id):
            raise ValueError("invalid stream generation")
        return self.directory / f"inspector-{stream_id}.jsonl"

    def append(self, stream_id, event):
        """No disk operations on the event producer. Missing entries are counted on export."""
        try:
            self._ensure_worker()
            self._queue.put_nowait((stream_id, {**event, "metadata":dict(event.get("metadata") or {})}, None))
            return True
        except (queue.Full, RuntimeError):
            return False

    def flush(self, timeout=3.0):
        marker = threading.Event()
        try:
            self._ensure_worker()
            self._queue.put(("", None, marker), timeout=timeout)
            return marker.wait(timeout)
        except (queue.Full, RuntimeError):
            return False

    def _run(self):
        handle = None
        generation = ""
        while True:
            stream_id, event, marker = self._queue.get()
            try:
                if marker is not None:
                    if handle is not None:
                        handle.flush()
                    marker.set()
                    continue
                if handle is None or generation != stream_id:
                    if handle is not None:
                        handle.close()
                        handle = None
                    self.directory.mkdir(parents=True, exist_ok=True)
                    handle = self._path(stream_id).open("a", encoding="utf-8", buffering=1)
                    generation = stream_id
                handle.write(json.dumps(event, ensure_ascii=True, separators=(",", ":")) + "\n")
            except (OSError, ValueError, TypeError):
                if handle is not None:
                    try: handle.close()
                    except OSError: pass
                handle = None
            finally:
                self._queue.task_done()

    def export_json(self, stream_id, through_sequence, flushed):
        """Stream only this generation, bounded by a captured sequence watermark."""
        yield json.dumps({"stream_id":stream_id,"through_sequence":through_sequence,"flushed":flushed})[:-1] + ',"events":['
        count, last, read_error = 0, 0, False
        try:
            with self._path(stream_id).open(encoding="utf-8") as handle:
                for line in handle:
                    try:
                        event=json.loads(line)
                        sequence=int(event["sequence"])
                    except (ValueError, TypeError, KeyError):
                        read_error=True
                        continue
                    if sequence>through_sequence:
                        break
                    if sequence<=last:
                        read_error=True
                        continue
                    yield ("," if count else "") + json.dumps(event,ensure_ascii=True,separators=(",",":"))
                    count+=1
                    last=sequence
        except FileNotFoundError:
            read_error=through_sequence>0
        except OSError:
            read_error=True
        missing=max(0,through_sequence-count)
        yield '],' + json.dumps({"written":count,"missing":missing,"complete":flushed and not read_error and missing==0,"read_error":read_error})[1:]
