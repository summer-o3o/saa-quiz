# saa-quiz 서빙 스크립트 공통 값 (다른 스크립트가 source 한다)
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${SAA_PORT:-4873}"
LABEL="com.saa-quiz.server"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
LOG_DIR="$HOME/Library/Logs/saa-quiz"
# launchd(로그인 항목)는 macOS 개인정보 보호 때문에 ~/Desktop 을 못 읽는다.
# 그래서 서버와 빌드 결과(dist)를 여기로 복사해서 서빙한다 (update.sh 가 빌드 때마다 맞춰 줌).
RUNTIME="$HOME/Library/Application Support/saa-quiz"
TS="$(command -v tailscale || echo /Applications/Tailscale.app/Contents/MacOS/Tailscale)"
NODE="$(command -v node || true)"
mkdir -p "$LOG_DIR"

ts_url() {
  "$TS" status --json 2>/dev/null | python3 -c 'import json,sys
try:
  d=json.load(sys.stdin); n=d["Self"]["DNSName"].rstrip(".")
  print("https://"+n) if n else None
except Exception: pass'
}

server_up() { lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; }

print_urls() {
  local url; url="$(ts_url)"
  echo ""
  echo "──────────────────────────────────────────────"
  if [ -n "$url" ]; then
    echo " 폰 사파리 주소 (이 주소 하나만 쓰세요):"
    echo "   $url"
    echo "   ※ 주소가 바뀌면 기록이 따로 저장돼요. 홈 화면 추가도 이 주소로."
  else
    echo " Tailscale 주소를 못 읽었어요 (로그인/실행 확인)."
  fi
  echo " 예비용 (같은 와이파이에서만): http://$(scutil --get LocalHostName 2>/dev/null).local:$PORT"
  echo "──────────────────────────────────────────────"
}

# tailscale serve는 tailnet에서 Serve가 꺼져 있으면 허용할 때까지 기다리므로 15초 제한을 건다
ts_serve() { perl -e 'alarm shift; exec @ARGV' 15 "$TS" serve --bg "$PORT"; }

# dist 와 서버 파일을 RUNTIME 으로 복사
sync_runtime() {
  mkdir -p "$RUNTIME"
  rsync -a --delete "$ROOT/dist/" "$RUNTIME/dist/"
  cp "$ROOT/tools/static-server.mjs" "$RUNTIME/static-server.mjs"
}
