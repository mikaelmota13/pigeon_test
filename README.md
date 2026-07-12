# Start containers without rebuilding
docker compose up -d

# Build backend + frontend only (pule printer)
docker compose build backend frontend
docker compose up -d

# Build printer skipping Chromium download (must support in package)
PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true docker compose build printer

# Testar sem buildar
docker compose up -d --no-build