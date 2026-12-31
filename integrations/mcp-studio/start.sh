        #!/usr/bin/env bash
        set -euo pipefail
        export MCP_CONTAINER_HOST="${MCP_CONTAINER_HOST:-0.0.0.0}"
        export MCP_CONTAINER_PORT="${MCP_CONTAINER_PORT:-8787}"
        if [[ -z "${MCP_CONTAINER_TOKEN:-}" ]]; then
          export MCP_CONTAINER_TOKEN="$(python3 -c 'import secrets; print("mcps_" + secrets.token_urlsafe(24))')"
          echo "Generated a temporary MCP token for this process."
        else
          export MCP_CONTAINER_TOKEN
        fi
        export STUDIO_MCP_URL="${STUDIO_MCP_URL:-http://127.0.0.1:38211/mcp}"
        export STUDIO_WORKSPACE="${STUDIO_WORKSPACE:-$(pwd)/workspace}"
        mkdir -p "$STUDIO_WORKSPACE"
        echo "Starting MCP Studio Linux Container Server on http://$MCP_CONTAINER_HOST:$MCP_CONTAINER_PORT/mcp"
        exec python3 "$(dirname "$0")/linux_container_mcp_server.py"
