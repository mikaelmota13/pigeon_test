#!/usr/bin/env bash
set -euo pipefail

# Simple deploy script for local network: builds and starts frontend+backend
# - If containers exist, they'll be started; otherwise they'll be created.
# - Prints the host IP that should be used to reach the frontend (http://IP:8080)

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

command -v docker >/dev/null 2>&1 || { echo 'Docker is required but not installed.' >&2; exit 1; }

COMPOSE_CMD="docker compose"
if ! $COMPOSE_CMD version >/dev/null 2>&1; then
  if ! command -v docker-compose >/dev/null 2>&1; then
    echo 'docker compose or docker-compose is required.' >&2
    exit 1
  else
    COMPOSE_CMD="docker-compose"
  fi
fi

echo "Using compose command: $COMPOSE_CMD"

# Check if containers already exist
exists() {
  docker ps -a --filter "name=$1" --format '{{.Names}}' | grep -wq "$1"
}

ensure_container() {
  name=$1
  if exists "$name"; then
    echo "Container $name exists. Starting..."
    docker start "$name" || true
  else
    echo "Container $name does not exist. Will be created by compose build/up."
  fi
}

echo "Ensuring any existing containers are started (backend/frontend)..."
ensure_container pigeon-backend || true
ensure_container pigeon-frontend || true
ensure_container pigeon-printer || true

echo "Building and starting services via compose (may rebuild images)..."
$COMPOSE_CMD up -d --build

echo "Waiting for frontend to be healthy (up to 60s)..."
for i in {1..30}; do
  st=$(docker inspect --format='{{.State.Status}}' pigeon-frontend 2>/dev/null || echo unknown)
  echo "  try $i: $st"
  if [ "$st" = "running" ]; then
    break
  fi
  sleep 2
done

echo "Ensuring printer service is running..."
for i in {1..15}; do
  pst=$(docker inspect --format='{{.State.Status}}' pigeon-printer 2>/dev/null || echo unknown)
  echo "  printer try $i: $pst"
  if [ "$pst" = "running" ]; then
    break
  fi
  sleep 1
done

# Determine host IP (macOS/Linux)
HOST_IP=""
if command -v ipconfig >/dev/null 2>&1 && ipconfig getifaddr en0 >/dev/null 2>&1; then
  HOST_IP=$(ipconfig getifaddr en0 || true)
fi
if [ -z "$HOST_IP" ]; then
  if command -v hostname >/dev/null 2>&1 && hostname -I >/dev/null 2>&1; then
    HOST_IP=$(hostname -I | awk '{print $1}')
  fi
fi
if [ -z "$HOST_IP" ]; then
  # fallback to parsing ifconfig
  if command -v ifconfig >/dev/null 2>&1; then
    HOST_IP=$(ifconfig | awk '/inet /{print $2}' | grep -v '^127\.' | head -n1 || true)
  fi
fi
HOST_IP=${HOST_IP:-127.0.0.1}

echo
echo "Frontend should be reachable at: http://${HOST_IP}:8080/"
echo "If you used a different port, adjust accordingly."
echo
echo "To stop the services: $COMPOSE_CMD down"
