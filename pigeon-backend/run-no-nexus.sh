#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "Running Pigeon backend using local settings (no corporate Nexus)..."
mvn -s settings-no-nexus.xml -Dmaven.repo.local="$(pwd)/.m2-temp" spring-boot:run
