from types import SimpleNamespace
from unittest.mock import AsyncMock,Mock
import pytest
import celia.service_context as module

@pytest.mark.asyncio
async def test_one_discovery_same_snapshot_for_prompt_and_manager(monkeypatch):
    raw={"read":object()}
    servers={"memory":{"read":{}}}
    adapter=SimpleNamespace(get_server_and_tool_info=AsyncMock(return_value=(servers,raw)),
                            construct_mcp_prompt_string=Mock(return_value="prompt"),
                            format_tools_for_api=Mock(return_value=(["o"],["c"])))
    ctx=SimpleNamespace(tool_adapter=adapter,send_text=None,client_uid=None)
    monkeypatch.setattr(module,"ServerRegistry",Mock(return_value=object()))
    manager=Mock(return_value=object())
    monkeypatch.setattr(module,"ToolManager",manager)
    monkeypatch.setattr(module,"MCPClient",Mock(return_value=object()))
    monkeypatch.setattr(module,"ToolExecutor",Mock(return_value=object()))
    await module.ServiceContext._init_mcp_components(ctx,True,["memory"])
    adapter.get_server_and_tool_info.assert_awaited_once_with(["memory"])
    adapter.construct_mcp_prompt_string.assert_called_once_with(servers)
    adapter.format_tools_for_api.assert_called_once_with(raw)
    assert manager.call_args.kwargs["initial_tools_dict"] is raw
    assert ctx.mcp_prompt=="prompt"
