FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    git \
    python3 \
    python3-pip \
    nodejs \
    npm \
    ripgrep \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -u 10001 -s /bin/bash studio \
    && mkdir -p /opt/mcp-linux /workspace \
    && chown -R studio:studio /opt/mcp-linux /workspace

COPY linux_container_mcp_server.py /opt/mcp-linux/linux_container_mcp_server.py
COPY start.sh /opt/mcp-linux/start.sh
RUN chmod +x /opt/mcp-linux/start.sh

USER studio
WORKDIR /workspace
EXPOSE 8787

CMD ["python3", "/opt/mcp-linux/linux_container_mcp_server.py"]
