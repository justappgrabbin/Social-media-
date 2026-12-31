        # MCP Studio Optional Linux Container Runtime

        This bundle runs an isolated Linux container exposing an authenticated MCP JSON-RPC 2.0
        server (`linux_exec`, `linux_sysinfo`, `linux_read_file`, `linux_write_file`) that connects
        directly into **MCP Studio** without shipping native ELF binaries inside the Android APK.

        ## Option A: Run with Docker / Podman
        ```bash
        mkdir -p workspace
        docker compose up -d --build
        ```

        ## Option B: Run directly inside Android Linux Terminal VM, Crostini, or Linux Host
        ```bash
        chmod +x start.sh
        ./start.sh
        ```

        ## Connect in MCP Studio
        - **Container Endpoint URL**: `http://127.0.0.1:8787/mcp` (via `adb reverse tcp:8787 tcp:8787` or Android Linux VM loopback) or `http://<YOUR_LINUX_LAN_IP>:8787/mcp`
        - **Bearer Token**: use the token printed by the local server at startup. Tokens are intentionally not committed to this public repository.
        - **Transport**: Streamable HTTP (POST JSON-RPC 2.0)
        - **Studio Host MCP URL (optional reverse bridge)**: `http://127.0.0.1:38211/mcp`
