#!/bin/bash
# dist/ 를 고정 포트로 서빙하고, tailscale serve로 그 포트를 https로 내보낸다 (내 Tailscale 기기끼리만. Funnel 안 씀).
set -u
source "$(dirname "$0")/common.sh"
cd "$ROOT"
[ -f dist/index.html ] || { echo "dist가 없어서 먼저 빌드해요"; npm run build || exit 1; }
sync_runtime

if launchctl print "gui/$(id -u)/$LABEL" >/dev/null 2>&1; then
  launchctl kickstart "gui/$(id -u)/$LABEL" >/dev/null 2>&1 || true
elif ! server_up; then
  nohup "$NODE" "$RUNTIME/static-server.mjs" "$PORT" "$RUNTIME/dist" 0.0.0.0 >>"$LOG_DIR/server.log" 2>&1 &
fi
for _ in $(seq 1 60); do server_up && break; sleep 0.5; done
server_up && echo "✓ 정적 서버: http://localhost:$PORT" || { echo "✕ 서버가 안 떴어요. $LOG_DIR/server.log 확인"; exit 1; }

if ts_serve; then
  echo "✓ tailscale serve: https(443) → localhost:$PORT"
else
  echo "✕ tailscale serve 실패 — 작업_기록.md 맨 위의 'Tailscale HTTPS 켜기'를 따라 해 주세요"
fi
"$TS" serve status 2>/dev/null | sed 's/^/   /'
print_urls
