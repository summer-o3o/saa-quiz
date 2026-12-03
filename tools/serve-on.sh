#!/bin/bash
# 맥에 로그인하면 서버와 tailscale serve가 자동으로 켜지게 (launchd 등록)
set -eu
source "$(dirname "$0")/common.sh"
[ -n "$NODE" ] || { echo "node를 못 찾았어요"; exit 1; }
mkdir -p "$(dirname "$PLIST")"
sync_runtime
# launchd가 실행할 스크립트 (Desktop 밖, 값은 모두 절대 경로로 박아 둠)
cat >"$RUNTIME/launchd-run.sh" <<RUN
#!/bin/bash
# 맥 로그인 때 launchd가 실행: tailscale serve 다시 걸기 + 정적 서버 (KeepAlive로 꺼지면 다시 켜짐)
for _ in \$(seq 1 30); do "$TS" status >/dev/null 2>&1 && break; sleep 2; done
perl -e 'alarm shift; exec @ARGV' 15 "$TS" serve --bg $PORT >>"$LOG_DIR/serve.log" 2>&1 || echo "\$(date) tailscale serve 실패 (Serve/HTTPS 허용 필요?)" >>"$LOG_DIR/serve.log"
exec "$NODE" "$RUNTIME/static-server.mjs" $PORT "$RUNTIME/dist" 0.0.0.0
RUN
chmod +x "$RUNTIME/launchd-run.sh"
cat >"$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$RUNTIME/launchd-run.sh</string></array>
  <key>EnvironmentVariables</key><dict>
    <key>SAA_NODE</key><string>$NODE</string>
    <key>PATH</key><string>$(dirname "$NODE"):/usr/bin:/bin:/usr/sbin:/sbin:/Applications/Tailscale.app/Contents/MacOS</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>$LOG_DIR/server.log</string>
  <key>StandardErrorPath</key><string>$LOG_DIR/server.log</string>
</dict></plist>
PL
# nohup으로 띄운 서버가 있으면 끄고 launchd로 넘긴다
pkill -f "static-server.mjs $PORT" 2>/dev/null || true
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
echo "✓ launchd 등록: $PLIST (로그인할 때 자동 시작, 꺼지면 다시 켜짐)"
"$ROOT/tools/serve.sh"
