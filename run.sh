#!/usr/bin/env bash
set -e

cleanup_math_containers() {
  local stale
  stale="$(docker ps -a --format '{{.Names}}' \
    | grep -E '^(primary-math-learning|primary-math-learning-cloudflared)$' \
    || true)"

  if [[ -z "$stale" ]]; then
    echo "No primary math containers to remove."
    return
  fi

  echo "$stale" | xargs -r docker rm -f >/dev/null
  echo "Removed primary math containers."
}

# Load .env and export all vars so Compose can interpolate them.
if [[ -f .env ]]; then
  set -a
  source .env
  set +a
  # cloudflared reads TUNNEL_TOKEN; map common Cloudflare token names.
  export TUNNEL_TOKEN="${TUNNEL_TOKEN:-${CLOUDFLARE_TUNNEL_TOKEN:-${CLOUDFLARE_API_TOKEN:-}}}"
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker is required. Please install Docker."
  exit 1
fi

if [[ "${1:-}" = "--clean" ]]; then
  cleanup_math_containers
  exit 0
fi

if [[ "${1:-}" = "--stop" ]]; then
  echo "Stopping containers..."
  cleanup_math_containers
  echo "Stopped."
  exit 0
fi

if docker compose version >/dev/null 2>&1; then
  COMPOSE=(docker compose)
  export DOCKER_BUILDKIT=1
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE_VERSION="$(docker-compose version --short 2>/dev/null || true)"
  if [[ "$COMPOSE_VERSION" =~ ^1\. ]]; then
    DOCKER_VERSION="$(docker version --format '{{.Server.Version}}' 2>/dev/null || true)"
    echo "docker-compose $COMPOSE_VERSION is too old for Docker Engine ${DOCKER_VERSION:-current}."
    echo "Install Docker Compose v2, then clean stale containers with: ./run.sh --clean"
    exit 1
  fi
  COMPOSE=(docker-compose)
  DOCKER_MAJOR="$(docker version --format '{{.Server.Version}}' 2>/dev/null \
    | cut -d. -f1 || echo 0)"
  if [[ "$DOCKER_MAJOR" -ge 18 ]]; then
    export DOCKER_BUILDKIT=1
  fi
else
  echo "Docker Compose is required. Install the Docker Compose plugin or docker-compose."
  exit 1
fi

case "${1:-host}" in
  --init)
    if [[ ! -f .env && -f .env.example ]]; then
      cp .env.example .env
      echo "Created .env from .env.example."
      echo "Fill in TUNNEL_TOKEN, then run: ./run.sh cloudflare"
      exit 0
    fi
    echo ".env already exists."
    "${COMPOSE[@]}" build
    ;;
  dev)
    npm install
    npm run dev
    ;;
  build)
    "${COMPOSE[@]}" build
    ;;
  host|up)
    "${COMPOSE[@]}" up --build -d app
    echo "Primary Math Learning is running at http://localhost:5173"
    ;;
  tunnel|cloudflare)
    if [[ -z "${TUNNEL_TOKEN:-}" ]]; then
      echo "Set TUNNEL_TOKEN in .env before starting Cloudflare tunnel."
      echo "CLOUDFLARE_TUNNEL_TOKEN and CLOUDFLARE_API_TOKEN are also accepted."
      exit 1
    fi
    "${COMPOSE[@]}" up --build -d
    echo "Primary Math Learning is running at http://localhost:5173"
    echo "Cloudflare tunnel container started."
    ;;
  down|stop)
    "${COMPOSE[@]}" down
    ;;
  logs)
    "${COMPOSE[@]}" logs -f app
    ;;
  tunnel-logs|cloudflare-logs)
    "${COMPOSE[@]}" logs -f tunnel
    ;;
  *)
    echo "Usage: ./run.sh [--init|--clean|--stop]"
    echo "       ./run.sh [dev|build|host|up|tunnel|cloudflare]"
    echo "       ./run.sh [down|stop|logs|tunnel-logs|cloudflare-logs]"
    exit 1
    ;;
esac
