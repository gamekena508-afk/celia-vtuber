import asyncio
import threading
import pytest
from celia.core.observability import ObservabilityRecorder
from celia import observability_routes


@pytest.mark.asyncio
async def test_thread_event_wakes_stream_without_polling(monkeypatch):
    recorder = ObservabilityRecorder()
    monkeypatch.setattr(observability_routes, "observability", recorder)
    router = observability_routes.init_observability_routes()
    endpoint = next(route.endpoint for route in router.routes if route.path.endswith("/events"))
    class Request:
        client = type("Client", (), {"host": "127.0.0.1"})()
        async def is_disconnected(self):
            return False
    response = await endpoint(Request(), after=0)
    stream = response.body_iterator
    try:
        ready = await anext(stream)
        assert "stream-ready" in ready
        waiter = asyncio.create_task(anext(stream))
        await asyncio.sleep(0)
        thread = threading.Thread(target=lambda: recorder.emit_ambient("fixture.real", kind="test"))
        thread.start(); thread.join()
        frame = await asyncio.wait_for(waiter, timeout=0.2)
        assert "fixture.real" in frame and "id: 1" in frame
        recorder.clear()
        ready2 = await asyncio.wait_for(anext(stream), timeout=0.2)
        assert "stream-ready" in ready2 and ready2 != ready
        recorder.emit_ambient("fixture.after_reset", kind="test")
        assert "fixture.after_reset" in await asyncio.wait_for(anext(stream), timeout=0.2)
    finally:
        await stream.aclose()
    assert not recorder._subscribers
