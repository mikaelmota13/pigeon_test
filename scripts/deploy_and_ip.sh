#!/usr/bin/env bash
set -euo pipefail

echo "=> Starting: build and run docker compose services"

# detect docker compose command
COMPOSE_CMD=""
if command -v docker >/dev/null 2>&1; then
  if docker compose version >/dev/null 2>&1; then
    COMPOSE_CMD="docker compose"
  elif command -v docker-compose >/dev/null 2>&1; then
    COMPOSE_CMD="docker-compose"
  fi
fi

if [ -z "$COMPOSE_CMD" ]; then
  echo "ERROR: docker compose or docker-compose not found in PATH"
  exit 1
fi

echo "Using compose command: $COMPOSE_CMD"

echo "Building images (may take some time)..."
$COMPOSE_CMD build --no-cache

echo "Bringing containers up..."
$COMPOSE_CMD up -d

echo "Containers started. Waiting a few seconds for services to initialize..."
sleep 3

determine_ip() {
  local ip
  # macOS common interfaces
  if command -v ipconfig >/dev/null 2>&1; then
    for iface in en0 en1 en2; do
      ip=$(ipconfig getifaddr "$iface" 2>/dev/null || true)
      if [ -n "$ip" ]; then
        printf "%s" "$ip"
        return 0
      fi
    done
  fi

  # Linux: ip route
  if command -v ip >/dev/null 2>&1; then
    ip=$(ip -4 route get 1.1.1.1 2>/dev/null | awk '/src/ {print $NF; exit}') || true
    if [ -n "$ip" ]; then
      printf "%s" "$ip"
      return 0
    fi
  fi

  # hostname -I or hostname -i
  if command -v hostname >/dev/null 2>&1; then
    ip=$(hostname -I 2>/dev/null | awk '{print $1}' || true)
    if [ -n "$ip" ]; then
      printf "%s" "$ip"
      return 0
    fi
    ip=$(hostname -i 2>/dev/null || true)
    if [ -n "$ip" ] && [ "$ip" != "127.0.0.1" ]; then
      printf "%s" "$ip"
      return 0
    fi
  fi

  # ifconfig fallback
  if command -v ifconfig >/dev/null 2>&1; then
    ip=$(ifconfig 2>/dev/null | awk '/inet /{print $2}' | grep -m1 -E '^(10|172|192|169)\.' || true)
    if [ -n "$ip" ]; then
      printf "%s" "$ip"
      return 0
    fi
  fi

  # fallback to localhost
  printf "127.0.0.1"
  return 0
}

HOST_IP=$(determine_ip)

echo "Frontend: http://${HOST_IP}:8080/"
echo "Backend:  http://${HOST_IP}:8081/"
echo "Printer:  http://${HOST_IP}:4000/"

echo "Docker compose status:"
$COMPOSE_CMD ps

echo "Done."
