#!/bin/bash
# 重新建置並發佈：有設定 git remote 才會推上線，沒有就只建置＋本機 commit
set -e
cd "$(dirname "$0")/.."
node --check src/news-data.js
node --check src/posts-data.js
node src/card-colors.cjs || echo "card-colors: skipped (PICK UP keeps last colour data)"
node src/build.cjs
# 圖片在 Cloudflare R2（img.nomowho.com）：先把新增或變動的圖片傳上去，再推網頁，避免網頁先上線、圖片還沒到（2026-11-29）
if grep -q '"imgBase": *"https' src/site.config.json; then node src/sync-images.cjs; fi
git add -A
if git diff --cached --quiet; then echo "no changes"; exit 0; fi
git commit -q -m "${1:-update: $(date +%F)}"
if git remote get-url origin >/dev/null 2>&1; then git push -q origin HEAD && echo "pushed" && sleep 60 && node src/indexnow.cjs; else echo "committed locally (no remote yet)"; fi
