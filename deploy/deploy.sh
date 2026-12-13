#!/usr/bin/env bash
# JCloud 서버에서 재배포: 저장소 루트에서 ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

git pull --ff-only
npm ci
npm run build
sudo mkdir -p /var/www/patternmall
sudo rm -rf /var/www/patternmall/*
sudo cp -r dist/* /var/www/patternmall/
sudo nginx -t && sudo systemctl reload nginx

echo "배포 완료: $(git rev-parse HEAD)"
