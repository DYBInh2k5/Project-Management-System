#!/usr/bin/env bash
set -euo pipefail

# 1-Click VPS Setup Script (Ubuntu 22.04 / 24.04)
# Usage: bash deploy/setup-vps.sh

if ! command -v docker >/dev/null 2>&1; then
  echo ">>> Installing Docker & Docker Compose..."
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker "$USER" || true
fi

if [ ! -f .env ]; then
  echo ">>> Creating .env from .env.example..."
  cp .env.example .env
  echo ">>> IMPORTANT: Edit .env to set strong database passwords before production use!"
fi

echo ">>> Starting MariaDB, WordPress (PHP 8.3 FPM), and Nginx..."
docker compose up -d

echo ""
echo ">>> Done! Open http://$(curl -s ifconfig.me || echo 'YOUR_VPS_IP') in your browser to finish the 1-minute WordPress setup."
echo ">>> Then go to WP Admin -> Plugins -> Activate 'Agile Scrum Project Management System' (and optionally Members, WP Mail SMTP, BetterDocs)."
