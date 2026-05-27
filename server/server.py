
from fastmcp import FastMCP
import os
import sys

# Add server dir to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from tools.world_tools import register_world_tools
from tools.media_tools import register_media_tools
from tools.system_tools import register_system_tools
from tools.web_tools import register_web_tools
from tools.weather_tools import register_weather_tools
from tools.app_tools import register_app_tools
from tools.memory_tools import register_memory_tools
from tools.reminder_tools import register_reminder_tools
from tools.market_tools import register_market_tools
from tools.location_tools import register_location_tools
from tools.study_tools import register_study_tools

# Initialize FastMCP
mcp = FastMCP("SWASTIK Tools")

# Register all modules
register_world_tools(mcp)
register_media_tools(mcp)
register_system_tools(mcp)
register_web_tools(mcp)
register_weather_tools(mcp)
register_app_tools(mcp)
register_memory_tools(mcp)
register_reminder_tools(mcp)
register_market_tools(mcp)
register_location_tools(mcp)
register_study_tools(mcp)

from starlette.requests import Request
from starlette.responses import JSONResponse

if __name__ == "__main__":
    # Custom route to handle HTTP POST requests from Next.js proxy
    @mcp.custom_route("/", methods=["GET", "HEAD"])
    async def index(request: Request):
        return JSONResponse({"status": "healthy", "service": "SWASTIK Tools"})

    @mcp.custom_route("/tools/{tool_name}", methods=["POST"])
    async def call_tool(request: Request):
        tool_name = request.path_params.get("tool_name")
        body = await request.json()
        try:
            result = await mcp.call_tool(tool_name, body)
            # result is a CallToolResult, extract the text
            text_result = result.content[0].text if result.content else str(result)
            return JSONResponse({"result": text_result})
        except Exception as e:
            return JSONResponse({"error": str(e)}, status_code=500)

    # Start the server dynamically on PORT from environment variable, falling back to 8000
    port = int(os.environ.get("PORT", 8000))
    mcp.run(transport="sse", host="0.0.0.0", port=port)
