#!/bin/bash
# 자동 시작을 끄고 서버와 tailscale serve를 내린다 (기록은 폰 브라우저에 그대로 남음)
source "$(dirname "$0")/common.sh"
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null && echo "✓ launchd 해제" || echo "- launchd 등록 없음"
rm -f "$PLIST"
pkill -f "static-server.mjs $PORT" 2>/dev/null && echo "✓ 서버 끔" || true
"$TS" serve --https=443 off 2>/dev/null && echo "✓ tailscale serve 끔" || echo "- tailscale serve 설정 없음"
